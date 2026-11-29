import { requestCountry } from "@/lib/locale";

export function GET(request: Request) {
  return Response.json(
    { country: requestCountry(request.headers) },
    {
      headers: {
        "Cache-Control": "private, no-store",
        Vary: "x-vercel-ip-country, cf-ipcountry",
      },
    },
  );
}
