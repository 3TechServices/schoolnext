import { headers } from "next/headers";
import Link from "next/link";
import type { DrupalNode } from "next-drupal";
import { GoogleTag } from "@/components/GoogleTag";
import { GovBanner } from "@/components/GovBanner";
import { SchoolFooter } from "@/components/SchoolFooter";
import { SchoolHeader } from "@/components/SchoolHeader";
import { drupal, drupalBaseUrl } from "@/lib/drupal";
import { getIdentifierSettings, getSchoolBySubdomain, getSchoolMenu, resolveSubdomain } from "@/lib/school";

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
  const [school, menuItems, identifier] = await Promise.all([
    getSchoolBySubdomain(subdomain),
    getSchoolMenu(subdomain),
    getIdentifierSettings(),
  ]);
  const showFederalBranding = school?.schoolType !== "tcs";

  let results: DrupalNode[] = [];
  if (school && query) {
    const searchParamsObj = new URLSearchParams({
      "filter[fulltext]": query,
      "filter[field_school]": String(school.tid),
      "filter[status]": "1",
      "fields[node--article]": "title,path,body,drupal_internal__nid",
      "fields[node--page]": "title,path,body,drupal_internal__nid",
    });
    const res = await drupal.fetch(
      `${drupalBaseUrl}/jsonapi/index/school_content?${searchParamsObj.toString()}`
    );
    if (res.ok) {
      const json = await res.json();
      results = (drupal.deserialize(json) as DrupalNode[]) ?? [];
    }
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
      <GoogleTag tagId={school?.googleTagId} />
      <SchoolHeader
        school={school}
        subdomain={subdomain}
        drupalBaseUrl={drupalBaseUrl}
        menuItems={menuItems}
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
            <ul className="usa-card-group margin-top-3">
              {results.map((node) => (
                <li key={node.id} className="usa-card tablet:grid-col-12">
                  <div className="usa-card__container">
                    <div className="usa-card__header">
                      <h2 className="usa-card__heading">
                        <Link
                          href={
                            node.path?.alias ||
                            `/node/${node.drupal_internal__nid}`
                          }
                          className="school-link text-no-underline"
                        >
                          {node.title}
                        </Link>
                      </h2>
                    </div>
                    {node.body?.processed && (
                      <div
                        className="usa-card__body"
                        dangerouslySetInnerHTML={{
                          __html: node.body.processed,
                        }}
                      />
                    )}
                  </div>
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
        identifier={identifier}
      />
    </div>
  );
}
