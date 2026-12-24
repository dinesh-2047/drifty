import bcrypt from "bcryptjs";
import connectDB from "@/lib/db";
import { User, Address, Order, ReturnRequest, LoyaltyTransaction, StoreCreditTransaction, Notification, Wishlist, SupportTicket, SupportMessage } from "@/models";
import { requireAuth } from "@/lib/auth-guard";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-response";
import { addressSchema } from "@/validators";

export async function GET() {
  try {
    const sessionUser = await requireAuth();
    await connectDB();
    const [user, addresses, orders, returns, loyaltyTx, creditTx, notifications, tickets] =
      await Promise.all([
        User.findById(sessionUser.id).lean(),
        Address.find({ userId: sessionUser.id }).sort({ isDefault: -1, createdAt: -1 }).lean(),
        Order.find({ userId: sessionUser.id }).sort({ createdAt: -1 }).limit(30).lean(),
        ReturnRequest.find({ userId: sessionUser.id }).sort({ createdAt: -1 }).lean(),
        LoyaltyTransaction.find({ userId: sessionUser.id }).sort({ createdAt: -1 }).limit(30).lean(),
        StoreCreditTransaction.find({ userId: sessionUser.id }).sort({ createdAt: -1 }).limit(30).lean(),
        Notification.find({ userId: sessionUser.id }).sort({ createdAt: -1 }).limit(30).lean(),
        SupportTicket.find({ userId: sessionUser.id }).sort({ updatedAt: -1 }).limit(20).lean(),
      ]);

    // Compute real Drifty Wrapped stats from user's completed orders
    const paidOrders = orders.filter((o) =>
      ["confirmed", "processing", "packed", "shipped", "out_for_delivery", "delivered"].includes(o.status)
    );
    let totalItemsBought = 0;
    let totalSavingsPaise = 0;
    for (const o of paidOrders) {
      for (const item of o.items || []) {
        totalItemsBought += item.quantity || 1;
        if (item.originalPricePaise > item.unitPricePaise) {
          totalSavingsPaise += (item.originalPricePaise - item.unitPricePaise) * (item.quantity || 1);
        }
      }
    }

    return apiSuccess({
      user,
      addresses,
      orders,
      returns,
      loyaltyTx,
      creditTx,
      notifications,
      tickets,
      wrapped: {
        ordersCount: paidOrders.length,
        totalItemsBought,
        totalSavingsPaise,
        totalSpentPaise: paidOrders.reduce((s, o) => s + (o.pricing?.totalPaise || 0), 0),
      },
    });
  } catch (err) {
    return handleApiError(err, "GET /api/account/me");
  }
}

export async function PATCH(request) {
  try {
    const sessionUser = await requireAuth();
    const body = await request.json();
    await connectDB();

    if (body.action === "change_password") {
      const user = await User.findById(sessionUser.id).select("+passwordHash");
      if (!user) return apiError("User not found", 404);
      if (user.passwordHash) {
        const ok = await bcrypt.compare(String(body.currentPassword || ""), user.passwordHash);
        if (!ok) return apiError("Current password is incorrect.", 400);
      }
      if (!body.newPassword || String(body.newPassword).length < 8) {
        return apiError("New password must be at least 8 characters.", 400);
      }
      user.passwordHash = await bcrypt.hash(String(body.newPassword), 12);
      await user.save();
      return apiSuccess({ updated: true, message: "Password updated." });
    }

    if (body.action === "mark_notifications_read") {
      await Notification.updateMany(
        { userId: sessionUser.id, isRead: false },
        { isRead: true, readAt: new Date() }
      );
      return apiSuccess({ updated: true });
    }

    if (body.action === "delete_account") {
      await User.findByIdAndUpdate(sessionUser.id, { status: "deleted" });
      return apiSuccess({ deleted: true });
    }

    const allowed = {};
    if (body.name) allowed.name = String(body.name).trim().slice(0, 100);
    if (body.phone !== undefined) allowed.phone = String(body.phone).trim().slice(0, 20);
    if (body.avatar) allowed.avatar = body.avatar;
    if (body.preferences) allowed.preferences = body.preferences;
    if (body.bodyMeasurements) allowed.bodyMeasurements = body.bodyMeasurements;

    const updated = await User.findByIdAndUpdate(sessionUser.id, allowed, { new: true }).lean();
    return apiSuccess(updated);
  } catch (err) {
    return handleApiError(err, "PATCH /api/account/me");
  }
}

export async function POST(request) {
  try {
    const sessionUser = await requireAuth();
    const body = await request.json();
    await connectDB();

    if (body.action === "add_address") {
      const parsed = addressSchema.parse(body.address);
      if (parsed.isDefault) {
        await Address.updateMany({ userId: sessionUser.id }, { isDefault: false });
      }
      const addr = await Address.create({ ...parsed, userId: sessionUser.id });
      return apiSuccess(addr, 201);
    }

    if (body.action === "delete_address") {
      await Address.findOneAndDelete({ _id: body.addressId, userId: sessionUser.id });
      return apiSuccess({ deleted: true });
    }

    return apiError("Unsupported action", 400);
  } catch (err) {
    return handleApiError(err, "POST /api/account/me");
  }
}

