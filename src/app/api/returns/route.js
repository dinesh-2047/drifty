import connectDB from "@/lib/db";
import { ReturnRequest, Order, OrderEvent } from "@/models";
import { returnRequestSchema } from "@/validators";
import { requireAuth } from "@/lib/auth-guard";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-response";

export async function POST(request) {
  try {
    const user = await requireAuth();
    const body = await request.json();
    const parsed = returnRequestSchema.parse(body);

    await connectDB();
    const order = await Order.findOne({ _id: parsed.orderId, userId: user.id });
    if (!order) return apiError("Order not found", 404);
    if (!["delivered", "shipped"].includes(order.status)) {
      return apiError("Returns can only be requested for delivered orders.", 400);
    }

    const selectedItems = order.items.filter((i) =>
      parsed.productIds.includes(String(i.productId))
    );
    if (selectedItems.length === 0) {
      return apiError("Select valid items from this order.", 400);
    }
    if (selectedItems.some((i) => i.isReturnable === false)) {
      return apiError("One or more selected items are final-sale (non-returnable).", 400);
    }

    const reqDoc = await ReturnRequest.create({
      orderId: order._id,
      orderNumber: order.orderNumber,
      userId: user.id,
      items: selectedItems.map((i) => ({
        productId: i.productId,
        name: i.name,
        sku: i.sku,
        quantity: i.quantity,
        pricePaise: i.unitPricePaise,
      })),
      reason: parsed.reason,
      description: parsed.description,
      preferredResolution: parsed.preferredResolution,
      evidenceImages: parsed.evidenceImages,
      status: "requested",
    });

    order.status = "return_requested";
    await order.save();
    await OrderEvent.create({
      orderId: order._id,
      type: "return_requested",
      title: "Return Requested",
      description: `Reason: ${parsed.reason}`,
      actorType: "customer",
      actorId: user.id,
    });

    return apiSuccess(reqDoc, 201);
  } catch (err) {
    return handleApiError(err, "POST /api/returns");
  }
}

