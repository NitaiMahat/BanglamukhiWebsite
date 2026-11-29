import { NextResponse } from "next/server";
import {
  apiError,
  authClient,
  mutationOrigin,
  rateLimit,
  readJson,
  requireStaff,
  serviceDB,
  SESSION_COOKIE,
} from "@/lib/backend";
import { InputError } from "@/lib/business-domain";
export async function GET() {
  try {
    const { staff } = await requireStaff();
    return Response.json(
      { staff },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    return apiError(error);
  }
}
export async function POST(request: Request) {
  try {
    mutationOrigin(request);
    await rateLimit(request, "login", 10);
    const body = await readJson(request, 3000);
    if (
      typeof body.email !== "string" ||
      body.email.length > 254 ||
      typeof body.password !== "string" ||
      body.password.length > 256
    )
      throw new InputError("Enter your staff email and password.");
    const { data, error } = await authClient().auth.signInWithPassword({
      email: body.email,
      password: body.password,
    });
    if (error || !data.session)
      throw new InputError(
        "Sign-in failed. Check your staff email and password.",
        401,
      );
    const member = await serviceDB()
      .from("staff_accounts")
      .select("user_id,name,role")
      .eq("user_id", data.user.id)
      .eq("active", true)
      .maybeSingle();
    if (member.error) throw member.error;
    if (!member.data)
      throw new InputError(
        "This account is not enabled for staff access.",
        403,
      );
    const res = NextResponse.json({ staff: member.data });
    // A short, server-verified session avoids storing tokens in localStorage.
    // Staff sign in again on expiry; no silent refresh token is exposed.
    res.cookies.set(SESSION_COOKIE, data.session.access_token, {
      httpOnly: true,
      sameSite: "strict",
      secure: process.env.NODE_ENV === "production" || new URL(request.url).protocol === "https:",
      path: "/",
      maxAge: Math.min(3600, data.session.expires_in),
    });
    res.headers.set("Cache-Control", "private, no-store");
    return res;
  } catch (error) {
    return apiError(error);
  }
}
export async function DELETE(request: Request) {
  try {
    mutationOrigin(request);
    const res = NextResponse.json({ ok: true });
    res.cookies.delete(SESSION_COOKIE);
    res.headers.set("Cache-Control", "no-store");
    return res;
  } catch (error) {
    return apiError(error);
  }
}
