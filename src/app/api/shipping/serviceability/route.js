import connectDB from "@/lib/db";
import { checkPincodeServiceability } from "@/services/shiprocket.service";
import { apiSuccess, handleApiError } from "@/lib/api-response";
import { integrations } from "@/config/env";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const pincode = searchParams.get("pincode") || "";
    const weightGrams = Number(searchParams.get("weight")) || 350;
    const cod = searchParams.get("cod") !== "false";

    if (integrations.hasMongo()) {
      await connectDB();
    }
    const result = await checkPincodeServiceability({ pincode, weightGrams, cod });
    return apiSuccess(result);
  } catch (err) {
    return handleApiError(err, "GET /api/shipping/serviceability");
  }
}

