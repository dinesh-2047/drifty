import connectDB from "@/lib/db";
import { SellSubmission } from "@/models";
import { sellSubmissionSchema } from "@/validators";
import { getSessionUser, requireStaff } from "@/lib/auth-guard";
import { PERMISSIONS } from "@/constants";
import { rupeesToPaise } from "@/utils/currency";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-response";

export async function GET() {
  try {
    await requireStaff(PERMISSIONS.SELL_SUBMISSIONS_MANAGE);
    await connectDB();
    const list = await SellSubmission.find().sort({ createdAt: -1 }).lean();
    return apiSuccess(list);
  } catch (err) {
    return handleApiError(err, "GET /api/sell-to-drifty");
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const parsed = sellSubmissionSchema.parse(body);
    const user = await getSessionUser();

    await connectDB();
    const submissionNumber = `SEL-${Date.now().toString(36).toUpperCase().slice(-6)}`;
    const doc = await SellSubmission.create({
      submissionNumber,
      userId: user?.id || null,
      sellerName: parsed.sellerName,
      sellerEmail: parsed.sellerEmail,
      sellerPhone: parsed.sellerPhone,
      itemTitle: parsed.itemTitle,
      brand: parsed.brand,
      category: parsed.category,
      size: parsed.size,
      condition: parsed.condition,
      description: parsed.description,
      expectedPricePaise: rupeesToPaise(parsed.expectedPriceRupees),
      images: parsed.images || [],
      status: "submitted",
    });

    return apiSuccess(doc, 201);
  } catch (err) {
    return handleApiError(err, "POST /api/sell-to-drifty");
  }
}

export async function PATCH(request) {
  try {
    const staff = await requireStaff(PERMISSIONS.SELL_SUBMISSIONS_MANAGE);
    const { id, status, offerPriceRupees, adminNote } = await request.json();
    if (!id) return apiError("Submission id required", 400);
    await connectDB();
    const updates = {
      status,
      adminNote: adminNote || "",
      reviewedBy: staff.id,
      reviewedAt: new Date(),
    };
    if (offerPriceRupees !== undefined) {
      updates.offerPricePaise = rupeesToPaise(offerPriceRupees);
    }
    const updated = await SellSubmission.findByIdAndUpdate(id, updates, { new: true });
    return apiSuccess(updated);
  } catch (err) {
    return handleApiError(err, "PATCH /api/sell-to-drifty");
  }
}

