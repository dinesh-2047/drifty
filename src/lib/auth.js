import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import connectDB from "@/lib/db";
import { User, Account } from "@/models";
import { loginSchema } from "@/validators";
import { ROLES } from "@/constants";

const providers = [
  Credentials({
    name: "credentials",
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" },
    },
    async authorize(credentials) {
      const parsed = loginSchema.safeParse(credentials);
      if (!parsed.success) return null;

      await connectDB();
      const user = await User.findOne({ email: parsed.data.email }).select("+passwordHash");
      if (!user || user.status !== "active") return null;

      if (user.lockUntil && user.lockUntil > new Date()) {
        throw new Error("Account temporarily locked due to too many failed attempts. Try again later.");
      }

      if (!user.passwordHash) return null;

      const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
      if (!valid) {
        const attempts = (user.failedLoginAttempts || 0) + 1;
        const update = { failedLoginAttempts: attempts };
        if (attempts >= 5) {
          update.lockUntil = new Date(Date.now() + 15 * 60 * 1000);
        }
        await User.findByIdAndUpdate(user._id, update);
        return null;
      }

      await User.findByIdAndUpdate(user._id, {
        failedLoginAttempts: 0,
        lockUntil: null,
        lastLoginAt: new Date(),
      });

      return {
        id: user._id.toString(),
        name: String(user.name || ""),
        email: String(user.email || ""),
        image: String(user.avatar?.url || ""),
        role: String(user.role || ROLES.CUSTOMER),
        permissions: Array.isArray(user.permissions)
          ? user.permissions.map(String)
          : [],
      };
    },
  }),
];

if (process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET) {
  providers.push(
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
      allowDangerousEmailAccountLinking: true,
    })
  );
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers,
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  secret: process.env.AUTH_SECRET || "drifty-dev-secret-change-in-production",
  trustHost: true,
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google" && user?.email) {
        await connectDB();
        let dbUser = await User.findOne({ email: user.email.toLowerCase() });
        if (!dbUser) {
          const refCode =
            "DRF" +
            Math.random().toString(36).substring(2, 8).toUpperCase();
          dbUser = await User.create({
            name: user.name || "Drifty Shopper",
            email: user.email.toLowerCase(),
            avatar: { url: user.image || "", publicId: "" },
            role: ROLES.CUSTOMER,
            emailVerified: new Date(),
            authProviders: ["google"],
            referralCode: refCode,
            lastLoginAt: new Date(),
          });
        } else if (dbUser.status !== "active") {
          return false;
        } else {
          if (!dbUser.authProviders.includes("google")) {
            dbUser.authProviders.push("google");
          }
          if (!dbUser.emailVerified) dbUser.emailVerified = new Date();
          dbUser.lastLoginAt = new Date();
          await dbUser.save();
        }

        await Account.findOneAndUpdate(
          {
            provider: account.provider,
            providerAccountId: account.providerAccountId,
          },
          {
            userId: dbUser._id,
            provider: account.provider,
            providerAccountId: account.providerAccountId,
            type: account.type || "oauth",
          },
          { upsert: true }
        );

        user.id = dbUser._id.toString();
        user.role = String(dbUser.role || ROLES.CUSTOMER);
        user.permissions = Array.isArray(dbUser.permissions)
          ? dbUser.permissions.map(String)
          : [];
      }
      return true;
    },
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = String(user.id || "");
        token.role = String(user.role || ROLES.CUSTOMER);
        token.permissions = Array.isArray(user.permissions)
          ? [...user.permissions].map(String)
          : [];
        token.picture = String(user.image || token.picture || "");
      }
      if (trigger === "update" && session?.name) {
        token.name = String(session.name);
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token) {
        session.user.id = token.id;
        session.user.role = token.role || ROLES.CUSTOMER;
        session.user.permissions = token.permissions || [];
        session.user.image = token.picture || "";
      }
      return session;
    },
  },
});

