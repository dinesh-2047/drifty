import { AuditLog } from "@/models";
import { getClientIp } from "@/lib/security";

export async function recordAuditLog({
  actor,
  action,
  entityType,
  entityId = "",
  summary = "",
  changes = {},
  request = null,
}) {
  try {
    await AuditLog.create({
      actorId: actor?.id || actor?._id || null,
      actorEmail: actor?.email || "system",
      actorRole: actor?.role || "system",
      action,
      entityType,
      entityId: String(entityId || ""),
      summary,
      changes,
      ip: request ? getClientIp(request) : "",
    });
  } catch (err) {
    console.error("[AuditLog] Failed to record audit log:", err?.message);
  }
}

