import connectDB from "@/lib/db";
import { Order, OrderEvent } from "@/models";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-response";
import { getSessionUser } from "@/lib/auth-guard";
import { isStaffRole } from "@/lib/permissions";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const orderNumber = (searchParams.get("orderNumber") || "").trim().toUpperCase();
    const email = (searchParams.get("email") || "").trim().toLowerCase();
    const id = searchParams.get("id");

    await connectDB();

    if (id) {
      const user = await getSessionUser();
      const order = await Order.findById(id).lean();
      if (!order) return apiError("Order not found", 404);
      const isOwner = user && String(order.userId) === String(user.id);
      const isStaff = user && isStaffRole(user.role);
      const isGuestMatch = email && order.guestEmail === email;
      if (!isOwner && !isStaff && !isGuestMatch) {
        return apiError("Order not found or access denied.", 403);
      }
      const events = await OrderEvent.find({
        orderId: order._id,
        ...(isStaff ? {} : { isInternal: false }),
      })
        .sort({ createdAt: 1 })
        .lean();
      return apiSuccess({ order, events });
    }

    if (orderNumber) {
      const order = await Order.findOne({ orderNumber }).lean();
      if (!order) return apiError("Order not found with that order number.", 404);
      if (email && order.guestEmail !== email && order.shippingAddress?.email?.toLowerCase() !== email) {
        return apiError("Order number and email do not match.", 404);
      }
      const events = await OrderEvent.find({ orderId: order._id, isInternal: false })
        .sort({ createdAt: 1 })
        .lean();
      return apiSuccess({
        order: {
          _id: order._id,
          orderNumber: order.orderNumber,
          status: order.status,
          paymentStatus: order.paymentStatus,
          paymentMethod: order.paymentMethod,
          courierName: order.courierName,
          trackingNumber: order.trackingNumber,
          estimatedDeliveryAt: order.estimatedDeliveryAt,
          items: order.items,
          pricing: order.pricing,
          createdAt: order.createdAt,
          shippingCity: order.shippingAddress?.city,
        },
        events,
      });
    }

    return apiError("Provide orderNumber or id.", 400);
  } catch (err) {
    return handleApiError(err, "GET /api/orders/lookup");
  }
}

