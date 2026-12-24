import connectDB from "@/lib/db";
import { Category } from "@/models";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-response";
import { requireStaff } from "@/lib/auth-guard";
import { PERMISSIONS } from "@/constants";
import { slugify } from "@/utils/helpers";

export async function GET() {
  try {
    await connectDB();
    const categories = await Category.find().sort({ displayOrder: 1, name: 1 }).lean();
    return apiSuccess(categories);
  } catch (err) {
    return handleApiError(err, "GET /api/categories");
  }
}

export async function POST(request) {
  try {
    await requireStaff(PERMISSIONS.CATEGORIES_MANAGE);
    const body = await request.json();
    if (!body.name) return apiError("Category name required", 400);
    await connectDB();
    const category = await Category.create({
      name: body.name.trim(),
      slug: slugify(body.slug || body.name),
      description: body.description || "",
      accentColor: body.accentColor || "#D4FF3F",
      displayOrder: Number(body.displayOrder) || 0,
      isVisible: body.isVisible !== false,
      image: body.image || { url: "", publicId: "" },
    });
    return apiSuccess(category, 201);
  } catch (err) {
    return handleApiError(err, "POST /api/categories");
  }
}

export async function PATCH(request) {
  try {
    await requireStaff(PERMISSIONS.CATEGORIES_MANAGE);
    const { id, ...updates } = await request.json();
    if (!id) return apiError("Category id required", 400);
    await connectDB();
    const updated = await Category.findByIdAndUpdate(id, updates, { new: true });
    return apiSuccess(updated);
  } catch (err) {
    return handleApiError(err, "PATCH /api/categories");
  }
}

export async function DELETE(request) {
  try {
    await requireStaff(PERMISSIONS.CATEGORIES_MANAGE);
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return apiError("Category id required", 400);
    await connectDB();
    await Category.findByIdAndDelete(id);
    return apiSuccess({ deleted: true });
  } catch (err) {
    return handleApiError(err, "DELETE /api/categories");
  }
}

