import connectDB from "@/lib/db";
import { HomepageContent } from "@/models";
import { integrations } from "@/config/env";
import { apiSuccess } from "@/lib/api-response";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!integrations.hasMongo()) return apiSuccess([]);
  try {
    await connectDB();
    const doc = await HomepageContent.findOne({ key: "default" })
      .select("announcements")
      .lean();
    return apiSuccess(doc?.announcements || []);
  } catch {
    return apiSuccess([]);
  }
}

