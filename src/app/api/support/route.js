import connectDB from "@/lib/db";
import { SupportTicket, SupportMessage } from "@/models";
import { supportTicketSchema } from "@/validators";
import { getSessionUser } from "@/lib/auth-guard";
import { apiSuccess, handleApiError } from "@/lib/api-response";

export async function POST(request) {
  try {
    const body = await request.json();
    const parsed = supportTicketSchema.parse(body);
    const user = await getSessionUser();

    await connectDB();
    const ticketNumber = `TKT-${Date.now().toString(36).toUpperCase().slice(-6)}`;
    const ticket = await SupportTicket.create({
      ticketNumber,
      userId: user?.id || null,
      name: parsed.name,
      email: parsed.email,
      orderNumber: parsed.orderNumber || "",
      category: parsed.category,
      subject: parsed.subject,
      priority: "medium",
      status: "open",
    });

    await SupportMessage.create({
      ticketId: ticket._id,
      senderType: "customer",
      senderId: user?.id || null,
      senderName: parsed.name,
      message: parsed.message,
      attachments: parsed.attachments || [],
    });

    return apiSuccess(ticket, 201);
  } catch (err) {
    return handleApiError(err, "POST /api/support");
  }
}

