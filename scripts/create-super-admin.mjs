import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const uri = process.env.MONGODB_URI;
const email = process.env.INITIAL_ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.INITIAL_ADMIN_PASSWORD;
const name = process.env.INITIAL_ADMIN_NAME || "Drifty Super Admin";

if (!uri) {
  console.error("Error: MONGODB_URI is not set.");
  process.exit(1);
}
if (!email || !password || password.length < 10) {
  console.error(
    "Error: Set INITIAL_ADMIN_EMAIL and INITIAL_ADMIN_PASSWORD (min 10 chars) in .env.local or your shell before running this script."
  );
  process.exit(1);
}

await mongoose.connect(uri, { dbName: process.env.MONGODB_DB_NAME || "drifty" });

const usersCol = mongoose.connection.db.collection("users");
const passwordHash = await bcrypt.hash(password, 12);

const res = await usersCol.findOneAndUpdate(
  { email },
  {
    $set: {
      name,
      email,
      passwordHash,
      role: "super_admin",
      status: "active",
      emailVerified: new Date(),
      authProviders: ["credentials"],
      updatedAt: new Date(),
    },
    $setOnInsert: {
      loyaltyPoints: 0,
      storeCreditPaise: 0,
      totalSpentPaise: 0,
      orderCount: 0,
      referralCode: "DRFADMIN",
      createdAt: new Date(),
    },
  },
  { upsert: true, returnDocument: "after" }
);

console.log(`Super admin ready: ${res?.email || email} (role: super_admin)`);
await mongoose.disconnect();

