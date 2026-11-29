import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { marginStore, marginFloor } from "@/lib/server-pricing";
import { isSameOrigin } from "@/lib/server-request";
async function allowed() {
  if (process.env.NODE_ENV === "production" || process.env.ENABLE_LOCAL_DEMO !== "true") return false;
  return (await cookies()).get("be-demo-admin")?.value === "enabled";
}
export async function GET() {
  if (!(await allowed()))
    return NextResponse.json(
      { error: "Enter the demo dashboard first." },
      { status: 401 },
    );
  return NextResponse.json(Object.fromEntries(marginStore), {
    headers: { "Cache-Control": "no-store" },
  });
}
export async function POST(request: Request) {
  if (!(await allowed()) || !isSameOrigin(request))
    return NextResponse.json(
      { error: "Demo admin session required." },
      { status: 401 },
    );
  try {
    const body = await request.json();
    if (body.action === "validate") {
      const floor = marginFloor(body.items);
      if (!Number.isFinite(body.total) || body.total < floor - 0.001)
        return NextResponse.json(
          {
            error: `This offer is below the minimum acceptable total of NPR ${floor.toFixed(2)}.`,
          },
          { status: 422 },
        );
      return NextResponse.json({ ok: true, floor });
    }
    if (
      typeof body.id !== "string" ||
      body.id.length > 100 ||
      !Number.isFinite(body.cost) ||
      !Number.isFinite(body.minimum) ||
      body.cost <= 0 ||
      body.minimum < body.cost ||
      body.minimum > 10000000
    )
      return NextResponse.json(
        {
          error:
            "Minimum price must be at least purchase cost. Enter positive values.",
        },
        { status: 422 },
      );
    marginStore.set(body.id, { cost: body.cost, minimum: body.minimum });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Invalid request. Check the material list and pricing." },
      { status: 400 },
    );
  }
}
