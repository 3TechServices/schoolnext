import Link from "next/link";
import type { DrupalNode } from "next-drupal";
import { drupal, drupalBaseUrl } from "@/lib/drupal";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let articles: DrupalNode[] = [];
  let pages: DrupalNode[] = [];
  let fetchError: string | null = null;

  try {
    [articles, pages] = await Promise.all([
      drupal.getResourceCollection<DrupalNode[]>("node--article", {
        params: {
          "filter[status]": 1,
          "fields[node--article]": "title,path,body,created",
          sort: "-created",
        },
      }),
      drupal.getResourceCollection<DrupalNode[]>("node--page", {
        params: {
          "filter[status]": 1,
          "fields[node--page]": "title,path,body,created",
          sort: "-created",
        },
      }),
    ]);
  } catch (err) {
    fetchError =
      err instanceof Error ? err.message : "Unable to connect to Drupal 11.";
  }

  return (
    <main className="mx-auto w-full max-w-4xl px-6 py-12">
      <header className="mb-10 border-b border-zinc-200 pb-6 dark:border-zinc-800">
        <p className="text-xs font-semibold uppercase tracking-widest text-emerald-600">
          Headless Drupal 11 + Next.js
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">SchoolNext</h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          Connected to Drupal JSON:API at{" "}
          <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-xs dark:bg-zinc-800">
            {drupalBaseUrl}
          </code>
        </p>
      </header>

      {fetchError ? (
        <section className="rounded-lg border border-amber-300 bg-amber-50 p-5 text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
          <h2 className="font-semibold">Drupal 11 backend not reachable</h2>
          <p className="mt-1 text-sm">{fetchError}</p>
          <p className="mt-2 text-xs">
            Start Drupal locally using <code>./start-local.sh</code> in{" "}
            <code>/Applications/MAMP/htdocs/schoolnext</code>.
          </p>
        </section>
      ) : (
        <div className="space-y-10">
          <section>
            <h2 className="mb-4 text-xl font-semibold">Articles</h2>
            {articles.length === 0 ? (
              <p className="text-sm text-zinc-500">No published articles yet.</p>
            ) : (
              <div className="grid gap-4">
                {articles.map((node) => (
                  <article
                    key={node.id}
                    className="rounded-lg border border-zinc-200 p-5 transition hover:border-zinc-400 dark:border-zinc-800"
                  >
                    <h3 className="text-lg font-semibold">
                      <Link
                        href={node.path?.alias ?? `/node/${node.drupal_internal__nid}`}
                        className="hover:underline"
                      >
                        {node.title}
                      </Link>
                    </h3>
                    {node.body?.processed && (
                      <div
                        className="mt-2 text-sm text-zinc-600 dark:text-zinc-400"
                        dangerouslySetInnerHTML={{ __html: node.body.processed }}
                      />
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>

          <section>
            <h2 className="mb-4 text-xl font-semibold">Pages</h2>
            {pages.length === 0 ? (
              <p className="text-sm text-zinc-500">No published pages yet.</p>
            ) : (
              <ul className="space-y-2">
                {pages.map((node) => (
                  <li key={node.id}>
                    <Link
                      href={node.path?.alias ?? `/node/${node.drupal_internal__nid}`}
                      className="text-emerald-600 hover:underline dark:text-emerald-400"
                    >
                      {node.title} →
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
