import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ContentEditor } from "@/components/admin/content-editor";
import { readContent } from "@/lib/cms/store";
import { readSession } from "@/lib/reserve/auth";

export const metadata: Metadata = {
  title: "Content · the menu and copy",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminContent() {
  if (!(await readSession())) redirect("/admin/login");

  const saved = readContent();
  const published = new Date(saved.updatedAt).getTime() > 0;

  return (
    <main className="admin">
      <div className="shell">
        <header className="admin-bar">
          <div>
            <p className="eyebrow">Content</p>
            <h1 className="admin-title">
              The menu &amp; copy
              <span>
                {published
                  ? `Published ${new Intl.DateTimeFormat("en-GB", {
                      dateStyle: "medium",
                      timeStyle: "short",
                      timeZone: "UTC",
                    }).format(new Date(saved.updatedAt))}`
                  : "Editing the defaults — nothing published yet"}
              </span>
            </h1>
          </div>

          <nav className="admin-week" aria-label="Admin">
            <Link href="/admin">← The book</Link>
            <Link href="/" target="_blank">
              English site
            </Link>
            <Link href="/pt" target="_blank">
              Site em português
            </Link>
          </nav>
        </header>

        <ContentEditor initial={saved.content} />
      </div>
    </main>
  );
}
