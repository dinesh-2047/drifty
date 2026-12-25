import mongoose from "mongoose";

const cached =
  globalThis.__driftyMongoose ||
  (globalThis.__driftyMongoose = { conn: null, promise: null });

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("[DB] Missing MONGODB_URI environment variable.");
    throw new Error("Service is temporarily unavailable. Please try again shortly.");
  }

  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (!cached.promise) {
    const dbName = process.env.MONGODB_DB_NAME || "drifty";
    cached.promise = mongoose
      .connect(uri, {
        dbName,
        bufferCommands: false,
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 8000,
      })
      .then((m) => m)
      .catch((err) => {
        cached.promise = null;
        throw err;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}

export async function withTransaction(fn) {
  await connectDB();
  let session;
  try {
    session = await mongoose.startSession();
    let result;
    await session.withTransaction(async () => {
      result = await fn(session);
    });
    return result;
  } catch (err) {
    // Fallback for standalone MongoDB instances that don't support transactions
    if (
      err?.code === 20 ||
      err?.message?.includes("Transaction numbers are only allowed on a replica set") ||
      err?.message?.includes("does not support retryable writes")
    ) {
      return await fn(null);
    }
    throw err;
  } finally {
    if (session) {
      await session.endSession();
    }
  }
}

export default connectDB;

