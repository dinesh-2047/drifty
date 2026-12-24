import connectDB from "@/lib/db";
import { Drop } from "@/models";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-response";
import { requireStaff } from "@/lib/auth-guard";
import { PERMISSIONS } from "@/constants";
import { slugify } from "@/utils/helpers";

export async function GET() {
  try {
    await connectDB();
    const drops = await Drop.find().sort({ releaseAt: -1 }).lean();
    return apiSuccess(drops);
  } catch (err) {
    return handleApiError(err, "GET /api/drops");
  }
}

export async function POST(request) {
  try {
    await requireStaff(PERMISSIONS.DROPS_MANAGE);
    const body = await request.json();
    if (!body.name || !body.releaseAt) {
      return apiError("Drop name and release date are required", 400);
    }
    await connectDB();
    const releaseDate = new Date(body.releaseAt);
    const status =
      body.status || (releaseDate <= new Date() ? "live" : "scheduled");
    const drop = await Drop.create({
      name: body.name.trim(),
      slug: slugify(body.slug || body.name),
      subtitle: body.subtitle || "",
      description: body.description || "",
      accentColor: body.accentColor || "#D4FF3F",
      banner: body.banner || { url: "", publicId: "" },
      releaseAt: releaseDate,
      earlyAccessAt: body.earlyAccessAt ? new Date(body.earlyAccessAt) : null,
      earlyAccessMinPoints: Number(body.earlyAccessMinPoints) || 0,
      status,
      isVisible: body.isVisible !== false,
      productIds: body.productIds || [],
    });
    return apiSuccess(drop, 201);
  } catch (err) {
    return handleApiError(err, "POST /api/drops");
  }
}

export async function PATCH(request) {
  try {
    await requireStaff(PERMISSIONS.DROPS_MANAGE);
    const { id, ...updates } = await request.json();
    if (!id) return apiError("Drop id required", 400);
    if (updates.releaseAt) updates.releaseAt = new Date(updates.releaseAt);
    await connectDB();
    const updated = await Drop.findByIdAndUpdate(id, updates, { new: true });
    return apiSuccess(updated);
  } catch (err) {
    return handleApiError(err, "PATCH /api/drops");
  }
}

