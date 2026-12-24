import connectDB from "@/lib/db";
import { Collection } from "@/models";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-response";
import { requireStaff } from "@/lib/auth-guard";
import { PERMISSIONS } from "@/constants";
import { slugify } from "@/utils/helpers";

export async function GET() {
  try {
    await connectDB();
    const collections = await Collection.find().sort({ displayOrder: 1, name: 1 }).lean();
    return apiSuccess(collections);
  } catch (err) {
    return handleApiError(err, "GET /api/collections");
  }
}

export async function POST(request) {
  try {
    await requireStaff(PERMISSIONS.CATEGORIES_MANAGE);
    const body = await request.json();
    if (!body.name) return apiError("Collection name required", 400);
    await connectDB();
    const collection = await Collection.create({
      name: body.name.trim(),
      slug: slugify(body.slug || body.name),
      tagline: body.tagline || "",
      description: body.description || "",
      accentColor: body.accentColor || "#B9A5FF",
      banner: body.banner || { url: "", publicId: "" },
      aesthetics: body.aesthetics || [],
      isFeatured: Boolean(body.isFeatured),
      isVisible: body.isVisible !== false,
      displayOrder: Number(body.displayOrder) || 0,
    });
    return apiSuccess(collection, 201);
  } catch (err) {
    return handleApiError(err, "POST /api/collections");
  }
}

export async function PATCH(request) {
  try {
    await requireStaff(PERMISSIONS.CATEGORIES_MANAGE);
    const { id, ...updates } = await request.json();
    if (!id) return apiError("Collection id required", 400);
    await connectDB();
    const updated = await Collection.findByIdAndUpdate(id, updates, { new: true });
    return apiSuccess(updated);
  } catch (err) {
    return handleApiError(err, "PATCH /api/collections");
  }
}

export async function DELETE(request) {
  try {
    await requireStaff(PERMISSIONS.CATEGORIES_MANAGE);
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return apiError("Collection id required", 400);
    await connectDB();
    await Collection.findByIdAndDelete(id);
    return apiSuccess({ deleted: true });
  } catch (err) {
    return handleApiError(err, "DELETE /api/collections");
  }
}

