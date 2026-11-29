import { NextResponse } from "next/server";
import { isSameOrigin } from "@/lib/server-request";
export async function POST(request: Request) {
  if (process.env.NODE_ENV === "production" || process.env.ENABLE_LOCAL_DEMO !== "true") return NextResponse.json({ error: "Demo disabled." }, { status: 404 });
  if (!isSameOrigin(request))
    return NextResponse.json(
      { error: "Invalid request origin." },
      { status: 403 },
    );
  const res = NextResponse.json({ demo: true });
  res.cookies.set("be-demo-admin", "enabled", {
    httpOnly: true,
    sameSite: "strict",
    secure: new URL(request.url).protocol === "https:",
    maxAge: 3600,
    path: "/",
  });
  return res;
}
export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete("be-demo-admin");
  return res;
}
