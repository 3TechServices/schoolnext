import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { DrupalNode } from "next-drupal";
import { drupal } from "@/lib/drupal";
import { getSchoolBySubdomain, resolveSubdomain } from "@/lib/school";

export const dynamic = "force-dynamic";

const NODE_TYPES = ["node--article", "node--page"];

export default async function DrupalSlugPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const path = `/${slug.join("/")}`;
  const hdrs = await headers();
  const subdomain = resolveSubdomain(hdrs.get("host"));

  const [translated, school] = await Promise.all([
    drupal.translatePath(path),
    getSchoolBySubdomain(subdomain),
  ]);

  if (!translated?.jsonapi?.resourceName) {
    notFound();
  }

  const type = translated.jsonapi.resourceName;
  if (!NODE_TYPES.includes(type)) {
    notFound();
  }

  const node = await drupal.getResource<DrupalNode>(
    type,
    translated.entity.uuid,
    {
      params: {
        [`fields[${type}]`]: "title,path,body,created",
      },
    }
  );

  if (!node) {
    notFound();
  }

  const primary = school?.primaryColor ?? "#0f766e";
  const secondary = school?.secondaryColor ?? "#d97706";

  return (
    <div
      className="min-h-screen flex flex-col"
      style={
        {
          "--school-primary": primary,
          "--school-secondary": secondary,
        } as React.CSSProperties
      }
    >
      <header
        className="border-b-4 text-white"
        style={{
          backgroundColor: "var(--school-primary)",
          borderColor: "var(--school-secondary)",
        }}
      >
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-4">
          <Link href="/" className="font-bold hover:underline">
            {school?.name ?? "SchoolNext"}
          </Link>
          <span className="text-xs text-white/80">{school?.grades}</span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl px-6 py-10">
        <Link
          href="/"
          className="text-sm font-medium hover:underline"
          style={{ color: "var(--school-primary)" }}
        >
          ← Back to {school?.name ?? "Home"}
        </Link>
        <article className="mt-6">
          <p className="text-xs uppercase tracking-wider text-zinc-500">
            {type.replace("node--", "")}
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">
            {node.title}
          </h1>
          {node.body?.processed && (
            <div
              className="mt-6 space-y-4 text-base leading-relaxed text-zinc-700"
              dangerouslySetInnerHTML={{ __html: node.body.processed }}
            />
          )}
        </article>
      </main>
    </div>
  );
}
