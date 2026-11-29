import { NextResponse, type NextRequest } from "next/server";
export function proxy(request: NextRequest) {
  const headers = new Headers(request.headers);
  headers.delete("x-be-route-language");
  if (/^\/ne(?:\/|$)/.test(request.nextUrl.pathname))
    headers.set("x-be-route-language", "ne");
  return NextResponse.next({ request: { headers } });
}
export const config = {
  matcher: ["/((?!api|_next|images|icon.svg|robots.txt|sitemap.xml).*)"],
};
