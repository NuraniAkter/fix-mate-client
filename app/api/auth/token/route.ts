import { SignJWT } from "jose";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";

export const dynamic = "force-dynamic";

// Issues a short-lived JWT for the Express API from the BetterAuth session.
// The JWT only identifies the user; the API always reloads the fresh role
// from MongoDB, so role changes take effect immediately.
export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return Response.json({ message: "Unauthorized" }, { status: 401 });
  }

  const secret = new TextEncoder().encode(
    process.env.JWT_SECRET || process.env.BETTER_AUTH_SECRET || ""
  );

  const token = await new SignJWT({
    email: session.user.email,
    name: session.user.name,
    role: (session.user as { role?: string }).role ?? "customer",
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(session.user.id)
    .setIssuedAt()
    .setExpirationTime("2h")
    .sign(secret);

  return Response.json({ token });
}
