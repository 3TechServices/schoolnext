import Link from "next/link";
import { notFound } from "next/navigation";
import type { DrupalNode } from "next-drupal";
import { drupal } from "@/lib/drupal";

export const dynamic = "force-dynamic";

const NODE_TYPES = ["node--article", "node--page"];

export default async function DrupalSlugPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const path = `/${slug.join("/")}`;

  const translated = await drupal.translatePath(path);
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

  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-12">
      <Link
        href="/"
        className="text-sm text-emerald-600 hover:underline dark:text-emerald-400"
      >
        ← Back to SchoolNext
      </Link>
      <article className="mt-6">
        <p className="text-xs uppercase tracking-wider text-zinc-500">
          {type.replace("node--", "")}
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight">{node.title}</h1>
        {node.body?.processed && (
          <div
            className="mt-6 space-y-4 text-base leading-relaxed text-zinc-700 dark:text-zinc-300"
            dangerouslySetInnerHTML={{ __html: node.body.processed }}
          />
        )}
      </article>
    </main>
  );
}
