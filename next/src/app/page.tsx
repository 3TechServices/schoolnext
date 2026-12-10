import { headers } from "next/headers";
import Link from "next/link";
import type { DrupalNode } from "next-drupal";
import { drupal, drupalBaseUrl } from "@/lib/drupal";
import {
  getAllSchools,
  getSchoolBySubdomain,
  resolveSubdomain,
  type SchoolConfig,
} from "@/lib/school";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ school?: string }>;
}) {
  const hdrs = await headers();
  const { school: querySchool } = await searchParams;
  const host = hdrs.get("host");
  const subdomain = resolveSubdomain(host, querySchool);

  let school: SchoolConfig | null = null;
  let allSchools: SchoolConfig[] = [];
  let articles: DrupalNode[] = [];
  let pages: DrupalNode[] = [];
  let fetchError: string | null = null;

  try {
    [school, allSchools] = await Promise.all([
      getSchoolBySubdomain(subdomain),
      getAllSchools(),
    ]);

    if (school) {
      [articles, pages] = await Promise.all([
        drupal.getResourceCollection<DrupalNode[]>("node--article", {
          params: {
            "filter[status]": 1,
            "filter[field_school.field_subdomain]": school.subdomain,
            "fields[node--article]": "title,path,body,created",
            sort: "-created",
          },
        }),
        drupal.getResourceCollection<DrupalNode[]>("node--page", {
          params: {
            "filter[status]": 1,
            "filter[field_school.field_subdomain]": school.subdomain,
            "fields[node--page]": "title,path,body,created",
            sort: "-created",
          },
        }),
      ]);
    }
  } catch (err) {
    fetchError =
      err instanceof Error ? err.message : "Unable to connect to Drupal 11.";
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
      {/* POC Tenant Switcher Bar */}
      <div className="bg-zinc-900 px-6 py-2 text-xs text-zinc-300">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2">
          <span>
            POC Tenant:{" "}
            <strong className="text-white">{subdomain}</strong> (Host:{" "}
            <code>{host ?? "localhost"}</code> • Single Drupal DB:{" "}
            <code>{drupalBaseUrl}</code>)
          </span>
          <div className="flex items-center gap-3">
            {allSchools.map((s) => (
              <Link
                key={s.id}
                href={`/?school=${s.subdomain}`}
                className={`rounded px-2 py-0.5 transition ${
                  s.subdomain === subdomain
                    ? "bg-white font-semibold text-zinc-900"
                    : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                }`}
              >
                {s.subdomain} ({s.name.split(" ")[0]})
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* School Branded Header */}
      <header
        className="border-b-4 text-white"
        style={{
          backgroundColor: "var(--school-primary)",
          borderColor: "var(--school-secondary)",
        }}
      >
        <div className="mx-auto flex max-w-5xl items-center gap-5 px-6 py-8">
          {school?.logoUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={school.logoUrl}
              alt={`${school.name} logo`}
              className="h-16 w-16 rounded-lg border-2 border-white/30 bg-white object-cover shadow"
            />
          )}
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-white/80">
              {school?.grades || "Bureau of Indian Education"}
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight">
              {school?.name ?? `Unknown School (${subdomain})`}
            </h1>
            {school?.tagline && (
              <p className="mt-1 text-sm text-white/90">{school.tagline}</p>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-10">
        {fetchError ? (
          <section className="rounded-lg border border-amber-300 bg-amber-50 p-5 text-amber-900">
            <h2 className="font-semibold">Drupal 11 backend not reachable</h2>
            <p className="mt-1 text-sm">{fetchError}</p>
          </section>
        ) : !school ? (
          <section className="rounded-lg border border-zinc-200 p-6">
            <h2 className="text-lg font-semibold">
              No school configured for subdomain &ldquo;{subdomain}&rdquo;
            </h2>
            <p className="mt-2 text-sm text-zinc-600">
              Add a term in Drupal&apos;s <strong>Schools</strong> vocabulary
              with <code>field_subdomain = {subdomain}</code>.
            </p>
          </section>
        ) : (
          <div className="grid gap-10 md:grid-cols-3">
            <section className="md:col-span-2">
              <h2
                className="mb-4 border-b-2 pb-2 text-xl font-semibold"
                style={{ borderColor: "var(--school-secondary)" }}
              >
                School News &amp; Announcements
              </h2>
              {articles.length === 0 ? (
                <p className="text-sm text-zinc-500">
                  No articles published for {school.name} yet.
                </p>
              ) : (
                <div className="grid gap-4">
                  {articles.map((node) => (
                    <article
                      key={node.id}
                      className="rounded-lg border border-zinc-200 p-5 transition hover:border-zinc-400"
                    >
                      <h3 className="text-lg font-semibold">
                        <Link
                          href={
                            node.path?.alias ??
                            `/node/${node.drupal_internal__nid}`
                          }
                          className="hover:underline"
                          style={{ color: "var(--school-primary)" }}
                        >
                          {node.title}
                        </Link>
                      </h3>
                      {node.body?.processed && (
                        <div
                          className="mt-2 text-sm text-zinc-600"
                          dangerouslySetInnerHTML={{
                            __html: node.body.processed,
                          }}
                        />
                      )}
                    </article>
                  ))}
                </div>
              )}
            </section>

            <aside className="space-y-6">
              <div className="rounded-lg border border-zinc-200 p-5">
                <h2 className="mb-3 text-base font-semibold">School Pages</h2>
                {pages.length === 0 ? (
                  <p className="text-sm text-zinc-500">No pages yet.</p>
                ) : (
                  <ul className="space-y-2 text-sm">
                    {pages.map((node) => (
                      <li key={node.id}>
                        <Link
                          href={
                            node.path?.alias ??
                            `/node/${node.drupal_internal__nid}`
                          }
                          className="font-medium hover:underline"
                          style={{ color: "var(--school-primary)" }}
                        >
                          {node.title} →
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="rounded-lg border border-zinc-200 p-5 text-sm text-zinc-600">
                <h2 className="mb-2 text-base font-semibold text-zinc-900">
                  Contact
                </h2>
                {school.address && <p>{school.address}</p>}
                {school.phone && <p className="mt-1">{school.phone}</p>}
              </div>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}
