import { NextResponse } from "next/server";
import { getAvailability } from "@/lib/reserve/availability";
import { isISO } from "@/lib/reserve/dates";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const date = new URL(request.url).searchParams.get("date") ?? "";

  if (!isISO(date)) {
    return NextResponse.json({ error: "Give the date as YYYY-MM-DD." }, { status: 400 });
  }

  return NextResponse.json(getAvailability(date), {
    headers: { "Cache-Control": "no-store" },
  });
}
