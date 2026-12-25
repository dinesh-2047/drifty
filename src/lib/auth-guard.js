import { auth } from "@/lib/auth";
import { hasPermission, isStaffRole } from "@/lib/permissions";
import { AppError } from "@/lib/api-response";
import { timingSafeCompare } from "@/lib/security";

export async function getSessionUser() {
  const session = await auth();
  return session?.user || null;
}

export async function requireAuth() {
  const user = await getSessionUser();
  if (!user) {
    throw new AppError("Authentication required. Please log in.", 401);
  }
  return user;
}

export async function requireStaff(permission = null) {
  const user = await requireAuth();
  if (!isStaffRole(user.role)) {
    throw new AppError("Forbidden: Staff access required.", 403);
  }
  if (permission && !hasPermission(user, permission)) {
    throw new AppError(`Forbidden: Missing permission (${permission}).`, 403);
  }
  return user;
}

export function requireCronSecret(request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    console.error("[Cron] Missing CRON_SECRET environment variable.");
    throw new AppError("Scheduled service unavailable.", 500);
  }
  const authHeader = request.headers.get("authorization") || "";
  const bearer = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
  const headerSecret = request.headers.get("x-cron-secret") || bearer;
  if (!timingSafeCompare(headerSecret, secret)) {
    throw new AppError("Unauthorized cron invocation.", 401);
  }
}

