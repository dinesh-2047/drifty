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
    return {
      configured: false,
      message: "Cloudinary credentials are not configured. Set CLOUDINARY_* env vars.",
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
    throw new AppError("Cloudinary is not configured.", 500);
  }
  const res = await cloudinary.uploader.destroy(publicId, {
    resource_type: resourceType,
  });
  return { deleted: res.result === "ok", result: res.result };
}

