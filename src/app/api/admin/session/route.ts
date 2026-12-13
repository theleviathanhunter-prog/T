import { ADMIN_COOKIE, checkPassword, issueSession } from "@/lib/reserve/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const form = await request.formData();
  const password = String(form.get("password") ?? "");
  const url = new URL(request.url);

  if (!checkPassword(password)) {
    return new Response(null, { status: 303, headers: { Location: "/admin/login?error=1" } });
  }

  const session = issueSession();
  const response = new Response(null, { status: 303, headers: { Location: "/admin" } });
  response.headers.append(
    "Set-Cookie",
    [
      `${ADMIN_COOKIE}=${session.value}`,
      "Path=/",
      "HttpOnly",
      "SameSite=Lax",
      `Expires=${session.expires.toUTCString()}`,
      ...(url.protocol === "https:" ? ["Secure"] : []),
    ].join("; "),
  );
  return response;
}
