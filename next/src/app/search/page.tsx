import { headers } from "next/headers";
import Link from "next/link";
import type { DrupalNode } from "next-drupal";
import { GovBanner } from "@/components/GovBanner";
import { SchoolFooter } from "@/components/SchoolFooter";
import { SchoolHeader } from "@/components/SchoolHeader";
import { drupal, drupalBaseUrl } from "@/lib/drupal";
import { getSchoolBySubdomain, resolveSubdomain } from "@/lib/school";

export const dynamic = "force-dynamic";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; school?: string }>;
}) {
  const hdrs = await headers();
  const { q = "", school: querySchool } = await searchParams;
  const query = q.trim();
  const subdomain = resolveSubdomain(hdrs.get("host"), querySchool);
  const school = await getSchoolBySubdomain(subdomain);
  const showFederalBranding = school?.schoolType !== "tcs";

  let results: DrupalNode[] = [];
  if (school && query) {
    const [articles, pages] = await Promise.all([
      drupal.getResourceCollection<DrupalNode[]>("node--article", {
        params: {
          "filter[status]": 1,
          "filter[field_school.field_subdomain]": school.subdomain,
          "filter[title][operator]": "CONTAINS",
          "filter[title][value]": query,
          "fields[node--article]": "title,path,body,drupal_internal__nid",
          sort: "-created",
        },
      }),
      drupal.getResourceCollection<DrupalNode[]>("node--page", {
        params: {
          "filter[status]": 1,
          "filter[field_school.field_subdomain]": school.subdomain,
          "filter[title][operator]": "CONTAINS",
          "filter[title][value]": query,
          "fields[node--page]": "title,path,body,drupal_internal__nid",
          sort: "-created",
        },
      }),
    ]);
    results = [...articles, ...pages];
  }

  const primary = school?.primaryColor ?? "#1B2B85";
  const secondary = school?.secondaryColor ?? "#A9AEB1";

  return (
    <div
      className="school-theme"
      style={
        {
          "--school-primary": primary,
          "--school-secondary": secondary,
        } as React.CSSProperties
      }
    >
      {showFederalBranding && <GovBanner />}
      <SchoolHeader
        school={school}
        subdomain={subdomain}
        drupalBaseUrl={drupalBaseUrl}
      />

      <main className="usa-section flex-1">
        <div className="grid-container">
          <Link href="/" className="school-link">
            ← Back to {school?.name ?? "Home"}
          </Link>
          <h1 className="margin-top-3">
            Search Results{query ? ` for "${query}"` : ""}
          </h1>

          {!query ? (
            <p>Enter a search term in the header above.</p>
          ) : results.length === 0 ? (
            <p>
              No matching articles or pages found for{" "}
              <strong>{school?.name ?? subdomain.toUpperCase()}</strong>.
            </p>
          ) : (
            <ul className="usa-list margin-top-3">
              {results.map((node) => (
                <li key={node.id} className="margin-bottom-2">
                  <Link
                    href={
                      node.path?.alias || `/node/${node.drupal_internal__nid}`
                    }
                    className="school-link font-sans-md"
                  >
                    {node.title}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
      <SchoolFooter
        school={school}
        subdomain={subdomain}
        drupalBaseUrl={drupalBaseUrl}
      />
    </div>
  );
}
