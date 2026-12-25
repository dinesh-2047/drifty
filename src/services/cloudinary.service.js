import { v2 as cloudinary } from "cloudinary";
import { integrations } from "@/config/env";
import { AppError } from "@/lib/api-response";

function configureCloudinary() {
  if (!integrations.hasCloudinary()) return false;
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
  return true;
}

const ALLOWED_FOLDERS = [
  "drifty/products",
  "drifty/defects",
  "drifty/categories",
  "drifty/collections",
  "drifty/drops",
  "drifty/banners",
  "drifty/avatars",
  "drifty/reviews",
  "drifty/returns",
  "drifty/support",
  "drifty/sell-to-drifty",
  "drifty/general",
];

export function createUploadSignature({ folder = "drifty/products", resourceType = "image" }) {
  if (!configureCloudinary()) {
    console.error("[Cloudinary] Missing CLOUDINARY_* environment variables.");
    return {
      configured: false,
      message: "Media uploads are temporarily unavailable. Please try again shortly.",
    };
  }

  const safeFolder = ALLOWED_FOLDERS.includes(folder) ? folder : "drifty/general";
  const timestamp = Math.round(Date.now() / 1000);
  const paramsToSign = {
    timestamp,
    folder: safeFolder,
  };

  const signature = cloudinary.utils.api_sign_request(
    paramsToSign,
    process.env.CLOUDINARY_API_SECRET
  );

  return {
    configured: true,
    timestamp,
    signature,
    folder: safeFolder,
    resourceType,
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
  };
}

export async function deleteCloudinaryAsset(publicId, resourceType = "image") {
  if (!publicId) return { deleted: false };
  if (!configureCloudinary()) {
    console.error("[Cloudinary] Missing CLOUDINARY_* environment variables.");
    throw new AppError("Media service is temporarily unavailable.", 503);
  }
  const res = await cloudinary.uploader.destroy(publicId, {
    resource_type: resourceType,
  });
  return { deleted: res.result === "ok", result: res.result };
}

