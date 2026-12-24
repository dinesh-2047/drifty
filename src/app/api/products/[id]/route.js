import connectDB from "@/lib/db";
import { Product, Wishlist, Notification, InventoryMovement } from "@/models";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-response";
import { requireStaff } from "@/lib/auth-guard";
import { PERMISSIONS } from "@/constants";
import { rupeesToPaise, calcDiscountPercent } from "@/utils/currency";
import { recordAuditLog } from "@/lib/audit";
import { sendEmail } from "@/services/email.service";
import { emailTemplates } from "@/emails/templates";
import { User } from "@/models";
import mongoose from "mongoose";

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    await connectDB();
    const query = mongoose.isValidObjectId(id) ? { _id: id } : { slug: id };
    const product = await Product.findOne(query)
      .populate("category", "name slug")
      .populate("collections", "name slug")
      .lean();
    if (!product) return apiError("Product not found", 404);
    return apiSuccess(product);
  } catch (err) {
    return handleApiError(err, "GET /api/products/[id]");
  }
}

export async function PATCH(request, { params }) {
  try {
    const staff = await requireStaff(PERMISSIONS.PRODUCTS_WRITE);
    const { id } = await params;
    const body = await request.json();

    await connectDB();
    const existing = await Product.findById(id).select("+costPricePaise");
    if (!existing) return apiError("Product not found", 404);

    const prevPrice = existing.sellingPricePaise;
    const prevQty = existing.quantity;

    const updates = { ...body };
    if (body.sellingPriceRupees !== undefined) {
      updates.sellingPricePaise = rupeesToPaise(body.sellingPriceRupees);
    }
    if (body.originalRetailPriceRupees !== undefined) {
      updates.originalRetailPricePaise = rupeesToPaise(body.originalRetailPriceRupees);
    }
    if (body.costPriceRupees !== undefined) {
      updates.costPricePaise = rupeesToPaise(body.costPriceRupees);
    }

    const nextSell = updates.sellingPricePaise ?? existing.sellingPricePaise;
    const nextOrig = updates.originalRetailPricePaise ?? existing.originalRetailPricePaise;
    updates.discountPercent = calcDiscountPercent(nextSell, nextOrig);

    // Detect Drifty Price Drop
    const priceDropped = nextSell < prevPrice;
    if (priceDropped) {
      updates.previousPricePaise = prevPrice;
      updates.priceDroppedAt = new Date();
    }

    const updated = await Product.findByIdAndUpdate(id, updates, { new: true });

    if (body.quantity !== undefined && body.quantity !== prevQty) {
      await InventoryMovement.create({
        productId: updated._id,
        sku: updated.sku,
        type: "adjustment",
        quantityDelta: body.quantity - prevQty,
        previousQty: prevQty,
        newQty: body.quantity,
        reason: body.adjustmentReason || "Admin inventory update",
        actorId: staff.id,
      });
    }

    // Notify price drop alert subscribers
    if (priceDropped) {
      const watchers = await Wishlist.find({ priceDropAlerts: updated._id }).select("userId").lean();
      if (watchers.length > 0) {
        const userIds = watchers.map((w) => w.userId);
        const users = await User.find({ _id: { $in: userIds } }).select("email preferences").lean();
        for (const u of users) {
          await Notification.create({
            userId: u._id,
            type: "price_drop",
            title: `Price Drop: ${updated.name}`,
            message: `Dropped from ₹${prevPrice / 100} to ₹${nextSell / 100}!`,
            link: `/product/${updated.slug}`,
          });
          if (u.preferences?.priceDropAlerts !== false && u.email) {
            const tpl = emailTemplates.priceDrop({
              productName: updated.name,
              slug: updated.slug,
              oldPricePaise: prevPrice,
              newPricePaise: nextSell,
            });
            sendEmail({ to: u.email, subject: tpl.subject, html: tpl.html }).catch(() => {});
          }
        }
      }
    }

    await recordAuditLog({
      actor: staff,
      action: "product.update",
      entityType: "Product",
      entityId: updated._id,
      summary: `Updated product ${updated.name} (${updated.sku})`,
      request,
    });

    return apiSuccess(updated);
  } catch (err) {
    return handleApiError(err, "PATCH /api/products/[id]");
  }
}

export async function DELETE(request, { params }) {
  try {
    const staff = await requireStaff(PERMISSIONS.PRODUCTS_DELETE);
    const { id } = await params;
    await connectDB();
    const updated = await Product.findByIdAndUpdate(
      id,
      { inventoryStatus: "archived", isPublished: false },
      { new: true }
    );
    if (!updated) return apiError("Product not found", 404);

    await recordAuditLog({
      actor: staff,
      action: "product.archive",
      entityType: "Product",
      entityId: updated._id,
      summary: `Archived product ${updated.name} (${updated.sku})`,
      request,
    });

    return apiSuccess({ archived: true, product: updated });
  } catch (err) {
    return handleApiError(err, "DELETE /api/products/[id]");
  }
}

