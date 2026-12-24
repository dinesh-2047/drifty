import mongoose from "mongoose";
import { Product, InventoryReservation, InventoryMovement } from "@/models";
import { AppError } from "@/lib/api-response";

/**
 * Atomically reserves inventory for one or more products during checkout.
 * Prevents two customers from reserving/buying the same 1-of-1 thrift item concurrently.
 */
export async function reserveInventoryItems({
  items,
  orderId = null,
  userId = null,
  guestToken = "",
  reservationMinutes = 15,
  session = null,
}) {
  const expiresAt = new Date(Date.now() + reservationMinutes * 60 * 1000);
  const reserved = [];

  try {
    for (const item of items) {
      const qty = Math.max(1, Number(item.quantity) || 1);
      const opts = session ? { new: true, session } : { new: true };

      // Atomic conditional update: only succeeds if available >= qty
      const updated = await Product.findOneAndUpdate(
        {
          _id: item.productId,
          isPublished: true,
          inventoryStatus: { $in: ["available", "reserved"] },
          $expr: {
            $gte: [{ $subtract: ["$quantity", "$reservedQuantity"] }, qty],
          },
        },
        [
          {
            $set: {
              reservedQuantity: { $add: ["$reservedQuantity", qty] },
              inventoryStatus: {
                $cond: {
                  if: {
                    $lte: [
                      {
                        $subtract: [
                          "$quantity",
                          { $add: ["$reservedQuantity", qty] },
                        ],
                      },
                      0,
                    ],
                  },
                  then: "reserved",
                  else: "available",
                },
              },
            },
          },
        ],
        opts
      );

      if (!updated) {
        const existing = await Product.findById(item.productId)
          .select("name inventoryStatus quantity reservedQuantity")
          .lean();
        const label = existing?.name || "Selected item";
        throw new AppError(
          `Sorry! "${label}" was just grabbed or is no longer available in the requested quantity.`,
          409,
          { productId: String(item.productId), code: "INSUFFICIENT_STOCK" }
        );
      }

      const reservationDocs = await InventoryReservation.create(
        [
          {
            productId: item.productId,
            orderId,
            userId: userId || null,
            guestToken: guestToken || "",
            quantity: qty,
            status: "active",
            expiresAt,
          },
        ],
        session ? { session } : {}
      );

      await InventoryMovement.create(
        [
          {
            productId: item.productId,
            sku: updated.sku,
            type: "reserve",
            quantityDelta: -qty,
            previousQty: updated.quantity - (updated.reservedQuantity - qty),
            newQty: Math.max(0, updated.quantity - updated.reservedQuantity),
            reason: `Checkout reservation (${reservationMinutes}m hold)`,
            referenceType: "order",
            referenceId: orderId ? String(orderId) : "",
            actorId: userId || null,
          },
        ],
        session ? { session } : {}
      );

      reserved.push({ product: updated, reservation: reservationDocs[0], quantity: qty });
    }

    return { reserved, expiresAt };
  } catch (err) {
    // If not in a replica-set transaction, roll back any items reserved before failure
    if (!session && reserved.length > 0) {
      for (const r of reserved) {
        await releaseSingleReservation(r.reservation._id, "rollback_on_error");
      }
    }
    throw err;
  }
}

/**
 * Releases a single active reservation atomically back into available stock.
 */
export async function releaseSingleReservation(
  reservationId,
  reason = "expired",
  session = null
) {
  const opts = session ? { new: true, session } : { new: true };
  const targetStatus = reason === "expired" ? "expired" : "released";

  const reservation = await InventoryReservation.findOneAndUpdate(
    { _id: reservationId, status: "active" },
    { status: targetStatus, releasedAt: new Date(), releaseReason: reason },
    opts
  );

  if (!reservation) return null;

  const updated = await Product.findOneAndUpdate(
    { _id: reservation.productId },
    [
      {
        $set: {
          reservedQuantity: {
            $max: [0, { $subtract: ["$reservedQuantity", reservation.quantity] }],
          },
          inventoryStatus: {
            $cond: {
              if: { $gt: ["$quantity", 0] },
              then: {
                $cond: {
                  if: {
                    $gt: [
                      {
                        $subtract: [
                          "$quantity",
                          {
                            $max: [
                              0,
                              { $subtract: ["$reservedQuantity", reservation.quantity] },
                            ],
                          },
                        ],
                      },
                      0,
                    ],
                  },
                  then: "available",
                  else: "$inventoryStatus",
                },
              },
              else: "sold_out",
            },
          },
        },
      },
    ],
    opts
  );

  if (updated) {
    await InventoryMovement.create(
      [
        {
          productId: updated._id,
          sku: updated.sku,
          type: "release",
          quantityDelta: reservation.quantity,
          previousQty: Math.max(0, updated.quantity - updated.reservedQuantity - reservation.quantity),
          newQty: Math.max(0, updated.quantity - updated.reservedQuantity),
          reason: `Reservation released: ${reason}`,
          referenceType: "reservation",
          referenceId: String(reservation._id),
        },
      ],
      session ? { session } : {}
    );
  }

  return reservation;
}

/**
 * Confirms all active reservations for an order when payment is verified or COD placed.
 */
export async function confirmOrderReservations(orderId, session = null) {
  const reservations = await InventoryReservation.find({
    orderId,
    status: "active",
  }).session(session || null);

  if (reservations.length === 0) {
    return { confirmed: 0, alreadyExpired: true };
  }

  const opts = session ? { new: true, session } : { new: true };
  let confirmed = 0;

  for (const res of reservations) {
    const marked = await InventoryReservation.findOneAndUpdate(
      { _id: res._id, status: "active" },
      { status: "confirmed", confirmedAt: new Date() },
      opts
    );
    if (!marked) continue;

    const updated = await Product.findOneAndUpdate(
      { _id: res.productId },
      [
        {
          $set: {
            quantity: { $max: [0, { $subtract: ["$quantity", res.quantity] }] },
            reservedQuantity: {
              $max: [0, { $subtract: ["$reservedQuantity", res.quantity] }],
            },
            soldQuantity: { $add: ["$soldQuantity", res.quantity] },
            inventoryStatus: {
              $cond: {
                if: {
                  $lte: [{ $max: [0, { $subtract: ["$quantity", res.quantity] }] }, 0],
                },
                then: "sold_out",
                else: "available",
              },
            },
            intakeStage: {
              $cond: {
                if: {
                  $lte: [{ $max: [0, { $subtract: ["$quantity", res.quantity] }] }, 0],
                },
                then: "sold",
                else: "$intakeStage",
              },
            },
            soldAt: {
              $cond: {
                if: {
                  $lte: [{ $max: [0, { $subtract: ["$quantity", res.quantity] }] }, 0],
                },
                then: new Date(),
                else: "$soldAt",
              },
            },
          },
        },
      ],
      opts
    );

    if (updated) {
      await InventoryMovement.create(
        [
          {
            productId: updated._id,
            sku: updated.sku,
            type: "sale",
            quantityDelta: -res.quantity,
            previousQty: updated.quantity + res.quantity,
            newQty: updated.quantity,
            reason: "Order confirmed & sold",
            referenceType: "order",
            referenceId: String(orderId),
          },
        ],
        session ? { session } : {}
      );
    }
    confirmed += 1;
  }

  return { confirmed, alreadyExpired: false };
}

/**
 * Releases all expired reservations reliably (called by cron & opportunistically before checkout).
 */
export async function releaseExpiredReservations(limit = 100) {
  const now = new Date();
  const expired = await InventoryReservation.find({
    status: "active",
    expiresAt: { $lte: now },
  })
    .sort({ expiresAt: 1 })
    .limit(limit)
    .select("_id orderId");

  let releasedCount = 0;
  for (const res of expired) {
    const done = await releaseSingleReservation(res._id, "expired");
    if (done) releasedCount += 1;
  }

  return { checked: expired.length, released: releasedCount };
}

/**
 * Restocks an item ONLY after admin quality inspection passes.
 */
export async function restockProductAfterInspection({
  productId,
  quantity = 1,
  actorId = null,
  reason = "Passed return quality inspection",
  referenceId = "",
}) {
  const id = mongoose.isValidObjectId(productId) ? productId : null;
  if (!id) throw new AppError("Invalid product ID", 400);

  const updated = await Product.findByIdAndUpdate(
    id,
    {
      $inc: { quantity },
      $set: {
        inventoryStatus: "available",
        intakeStage: "listed",
        soldAt: null,
      },
    },
    { new: true }
  );

  if (!updated) throw new AppError("Product not found", 404);

  await InventoryMovement.create({
    productId: updated._id,
    sku: updated.sku,
    type: "return_restock",
    quantityDelta: quantity,
    previousQty: Math.max(0, updated.quantity - quantity),
    newQty: updated.quantity,
    reason,
    referenceType: "return",
    referenceId: String(referenceId),
    actorId,
  });

  return updated;
}

