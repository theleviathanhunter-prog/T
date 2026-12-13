import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { readSession } from "@/lib/reserve/auth";
import { saveContent } from "@/lib/cms/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!(await readSession())) {
    return NextResponse.json({ error: "Sign in again to save." }, { status: 401 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Send the content as JSON." }, { status: 400 });
  }

  const body = payload as Record<string, unknown> | null;
  const content = body && typeof body === "object" && "content" in body ? body.content : body;

  try {
    const saved = saveContent(content);
    revalidatePath("/");
    revalidatePath("/pt");
    return NextResponse.json(
      { ok: true, updatedAt: saved.updatedAt },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json({ error: "The content could not be written." }, { status: 500 });
  }
}
