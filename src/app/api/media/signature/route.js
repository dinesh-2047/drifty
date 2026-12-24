import { createUploadSignature, deleteCloudinaryAsset } from "@/services/cloudinary.service";
import { requireAuth, requireStaff } from "@/lib/auth-guard";
import { PERMISSIONS } from "@/constants";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-response";

export async function POST(request) {
  try {
    await requireAuth();
    const { folder = "drifty/products", resourceType = "image" } = await request.json();
    const sig = createUploadSignature({ folder, resourceType });
    if (!sig.configured) return apiError(sig.message, 503);
    return apiSuccess(sig);
  } catch (err) {
    return handleApiError(err, "POST /api/media/signature");
  }
}

export async function DELETE(request) {
  try {
    await requireStaff(PERMISSIONS.MEDIA_MANAGE);
    const { searchParams } = new URL(request.url);
    const publicId = searchParams.get("publicId");
    const resourceType = searchParams.get("resourceType") || "image";
    const result = await deleteCloudinaryAsset(publicId, resourceType);
    return apiSuccess(result);
  } catch (err) {
    return handleApiError(err, "DELETE /api/media/signature");
  }
}

