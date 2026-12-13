import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

export default function proxy(request: NextRequest) {
  const lang = request.nextUrl.pathname.startsWith("/pt") ? "pt" : "en";
  const headers = new Headers(request.headers);
  headers.set("x-nocturne-lang", lang);
  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|stock|icons|opengraph-image).*)"],
};
