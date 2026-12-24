import { NextResponse } from "next/server";

export function apiSuccess(data, status = 200, meta = null) {
  const body = meta ? { success: true, data, meta } : { success: true, data };
  return NextResponse.json(body, { status });
}

export function apiError(message, status = 400, details = null) {
  const body = details
    ? { success: false, error: message, details }
    : { success: false, error: message };
  return NextResponse.json(body, { status });
}

export function handleApiError(err, context = "API") {
  // Zod v4 / v3 validation errors
  if (err?.name === "ZodError" || Array.isArray(err?.issues)) {
    return apiError("Validation failed", 400, err.issues || err.errors);
  }
  if (err?.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || "field";
    return apiError(`A record with this ${field} already exists.`, 409);
  }
  if (err?.name === "CastError") {
    return apiError("Invalid identifier format.", 400);
  }
  if (err?.statusCode && typeof err.statusCode === "number") {
    return apiError(err.message, err.statusCode, err.details);
  }
  console.error(`[${context}] Error:`, err?.message || err);
  const safeMessage =
    process.env.NODE_ENV === "production"
      ? "Something went wrong. Please try again."
      : err?.message || "Internal server error";
  return apiError(safeMessage, 500);
}

export class AppError extends Error {
  constructor(message, statusCode = 400, details = null) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.details = details;
  }
}

