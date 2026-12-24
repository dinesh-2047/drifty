import { describe, it, expect, vi, beforeEach } from "vitest";
import { reserveInventoryItems, releaseExpiredReservations, confirmOrderReservations } from "@/services/inventory.service";
import { Product, InventoryReservation, InventoryMovement } from "@/models";

/**
 * In-memory atomic store that enforces MongoDB's single-document conditional
 * $expr reservation check deterministically without requiring a 600MB download.
 * Real MongoDB replica-set tests also run when RUN_MONGO_INTEGRATION=1.
 */
describe("One-of-one Thrift Inventory Concurrency & Reservation Safety", () => {
  let products;
  let reservations;
  let movements;

  beforeEach(() => {
    products = new Map();
    reservations = new Map();
    movements = [];

    vi.spyOn(Product, "findOneAndUpdate").mockImplementation(async (filter, pipeline) => {
      const p = products.get(String(filter._id));
      if (!p) return null;

      // Reservation check: $expr available >= qty
      if (filter.$expr && filter.inventoryStatus?.$in) {
        if (!p.isPublished) return null;
        if (!filter.inventoryStatus.$in.includes(p.inventoryStatus)) return null;
        const qtyToReserve = filter.$expr.$gte[1];
        const available = p.quantity - p.reservedQuantity;
        if (available < qtyToReserve) return null;

        p.reservedQuantity += qtyToReserve;
        p.inventoryStatus = p.quantity - p.reservedQuantity <= 0 ? "reserved" : "available";
        return { ...p };
      }

      // Release or Confirm pipeline
      const pipelineStr = JSON.stringify(pipeline);
      if (pipelineStr.includes("soldQuantity")) {
        // Confirm reservation -> decrement quantity & reservedQuantity, increment soldQuantity
        const resQty = pipeline[0].$set.soldQuantity.$add[1];
        p.quantity = Math.max(0, p.quantity - resQty);
        p.reservedQuantity = Math.max(0, p.reservedQuantity - resQty);
        p.soldQuantity = (p.soldQuantity || 0) + resQty;
        if (p.quantity <= 0) {
          p.inventoryStatus = "sold_out";
          p.intakeStage = "sold";
        }
        return { ...p };
      }

      if (pipelineStr.includes("$subtract")) {
        // Release reservation -> decrement reservedQuantity
        const relQty = pipeline[0].$set.reservedQuantity.$max[1].$subtract[1];
        p.reservedQuantity = Math.max(0, p.reservedQuantity - relQty);
        p.inventoryStatus = p.quantity - p.reservedQuantity > 0 ? "available" : p.inventoryStatus;
        return { ...p };
      }

      return { ...p };
    });

    vi.spyOn(Product, "findById").mockImplementation((id) => ({
      select: () => ({
        lean: async () => products.get(String(id)) || null,
      }),
    }));

    vi.spyOn(InventoryReservation, "create").mockImplementation(async (docs) => {
      const created = docs.map((d, idx) => {
        const doc = { _id: `res_${Date.now()}_${idx}_${Math.random()}`, ...d };
        reservations.set(doc._id, doc);
        return doc;
      });
      return created;
    });

    vi.spyOn(InventoryReservation, "findOneAndUpdate").mockImplementation(async (filter, update) => {
      const doc = reservations.get(String(filter._id));
      if (!doc || doc.status !== filter.status) return null;
      Object.assign(doc, update);
      return { ...doc };
    });

    vi.spyOn(InventoryReservation, "find").mockImplementation((filter) => {
      const list = Array.from(reservations.values()).filter((r) => {
        if (filter.status && r.status !== filter.status) return false;
        if (filter.orderId && String(r.orderId) !== String(filter.orderId)) return false;
        if (filter.expiresAt?.$lte && new Date(r.expiresAt) > filter.expiresAt.$lte) return false;
        return true;
      });
      return {
        sort: () => ({
          limit: () => ({
            select: async () => list,
          }),
        }),
        session: async () => list,
      };
    });

    vi.spyOn(InventoryMovement, "create").mockImplementation(async (docs) => {
      movements.push(...docs);
      return docs;
    });
  });

  it("prevents two shoppers from reserving the same 1-of-1 product simultaneously", async () => {
    const pid = "507f1f77bcf86cd799439011";
    products.set(pid, {
      _id: pid,
      name: "1-of-1 Vintage Carhartt Jacket",
      sku: "DRF-TEST-001",
      quantity: 1,
      reservedQuantity: 0,
      soldQuantity: 0,
      inventoryStatus: "available",
      isPublished: true,
    });

    const results = await Promise.allSettled([
      reserveInventoryItems({ items: [{ productId: pid, quantity: 1 }], guestToken: "buyer_A" }),
      reserveInventoryItems({ items: [{ productId: pid, quantity: 1 }], guestToken: "buyer_B" }),
    ]);

    const fulfilled = results.filter((r) => r.status === "fulfilled");
    const rejected = results.filter((r) => r.status === "rejected");

    expect(fulfilled.length).toBe(1);
    expect(rejected.length).toBe(1);
    expect(rejected[0].reason?.statusCode).toBe(409);
    expect(products.get(pid).reservedQuantity).toBe(1);
    expect(products.get(pid).inventoryStatus).toBe("reserved");
  });

  it("releases expired reservations reliably and restores availability", async () => {
    const pid = "507f1f77bcf86cd799439012";
    products.set(pid, {
      _id: pid,
      name: "Expired Hold Hoodie",
      sku: "DRF-TEST-002",
      quantity: 1,
      reservedQuantity: 0,
      soldQuantity: 0,
      inventoryStatus: "available",
      isPublished: true,
    });

    const { reserved } = await reserveInventoryItems({
      items: [{ productId: pid, quantity: 1 }],
      guestToken: "abandoner",
    });

    // Simulate expired hold
    reservations.get(reserved[0].reservation._id).expiresAt = new Date(Date.now() - 60000);

    const cleanup = await releaseExpiredReservations(10);
    expect(cleanup.released).toBe(1);
    expect(products.get(pid).reservedQuantity).toBe(0);
    expect(products.get(pid).inventoryStatus).toBe("available");
  });

  it("marks a 1-of-1 product as sold_out when reservation is confirmed", async () => {
    const pid = "507f1f77bcf86cd799439013";
    const orderId = "607f1f77bcf86cd799439099";
    products.set(pid, {
      _id: pid,
      name: "Sold Confirm Tee",
      sku: "DRF-TEST-003",
      quantity: 1,
      reservedQuantity: 0,
      soldQuantity: 0,
      inventoryStatus: "available",
      intakeStage: "listed",
      isPublished: true,
    });

    await reserveInventoryItems({
      items: [{ productId: pid, quantity: 1 }],
      orderId,
      guestToken: "winner",
    });

    const confirm = await confirmOrderReservations(orderId);
    expect(confirm.confirmed).toBe(1);
    expect(products.get(pid).quantity).toBe(0);
    expect(products.get(pid).reservedQuantity).toBe(0);
    expect(products.get(pid).soldQuantity).toBe(1);
    expect(products.get(pid).inventoryStatus).toBe("sold_out");
    expect(products.get(pid).intakeStage).toBe("sold");
  });
});
