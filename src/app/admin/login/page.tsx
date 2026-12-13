import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { readSession, usesDefaultPassword, DEFAULT_PASSWORD } from "@/lib/reserve/auth";
import { brand } from "@/lib/content";

export const metadata: Metadata = {
  title: "Reservations · sign in",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminLogin({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (await readSession()) redirect("/admin");

  const { error } = await searchParams;
  const demo = usesDefaultPassword();

  return (
    <main className="admin admin-gate">
      <div className="shell admin-gate-inner">
        <p className="eyebrow">Pass</p>
        <h1 className="admin-title">
          Reservations
          <span>{brand.name}</span>
        </h1>

        <form className="admin-form" method="post" action="/api/admin/session">
          <label className="field">
            <span>Password</span>
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              required
              autoFocus
              aria-describedby={error ? "login-error" : undefined}
            />
          </label>

          {error ? (
            <p className="field-error" id="login-error" role="alert">
              That password is not right.
            </p>
          ) : null}

          <button className="btn btn-solid" type="submit">
            Open the book
          </button>

          {demo ? (
            <p className="admin-hint">
              Demo build: the password is <code>{DEFAULT_PASSWORD}</code>. Set{" "}
              <code>ADMIN_PASSWORD</code> to replace it.
            </p>
          ) : null}
        </form>

        <Link className="admin-back" href="/">
          ← Back to the site
        </Link>
      </div>
    </main>
  );
}
