import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const client = new MongoClient(process.env.MONGODB_URI as string);
const db = client.db(process.env.DB_NAME || "fixmate");

const appUrl = process.env.BETTER_AUTH_URL || "http://localhost:3000";
const trustedOrigins = Array.from(
  new Set(
    [
      appUrl,
      "http://localhost:3000",
      ...(process.env.TRUSTED_ORIGINS ?? "").split(","),
    ]
      .map((origin) => origin.trim())
      .filter(Boolean)
  )
);

export const auth = betterAuth({
  baseURL: appUrl,
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins,
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },
  database: mongodbAdapter(db, { client }),
  user: {
    additionalFields: {
      role: { type: "string", input: true, defaultValue: "customer" },
      phone: { type: "string", input: true, defaultValue: "" },
      area: { type: "string", input: true, defaultValue: "" },
      bio: { type: "string", input: true, defaultValue: "" },
    },
  },
  databaseHooks: {
    user: {
      create: {
        // Role is sanitised on the server: only customer or technician can be
        // self-selected at sign up. Admin accounts are promoted manually.
        before: async (user) => ({
          data: {
            ...user,
            role: user.role === "technician" ? "technician" : "customer",
            phone: typeof user.phone === "string" ? user.phone : "",
            area: typeof user.area === "string" ? user.area : "",
            bio: typeof user.bio === "string" ? user.bio : "",
          },
        }),
      },
    },
  },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-up/email") return;
      const password = (ctx.body as { password?: unknown } | undefined)?.password;
      if (
        typeof password !== "string" ||
        password.length < 6 ||
        !/[A-Z]/.test(password) ||
        !/[a-z]/.test(password)
      ) {
        throw new APIError("BAD_REQUEST", {
          message:
            "Password must be at least 6 characters and include an uppercase and a lowercase letter",
        });
      }
    }),
  },
});

export type AuthSession = typeof auth.$Infer.Session;
