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
            "fields[node--article]": "title,path,body,created,drupal_internal__nid",
            sort: "-created",
          },
        }),
        drupal.getResourceCollection<DrupalNode[]>("node--page", {
          params: {
            "filter[status]": 1,
            "filter[field_school.field_subdomain]": school.subdomain,
            "fields[node--page]": "title,path,body,created,drupal_internal__nid",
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
      className="school-theme"
      style={
        {
          "--school-primary": primary,
          "--school-secondary": secondary,
        } as React.CSSProperties
      }
    >
      {/* USWDS Official Government / BIE Banner */}
      <section className="usa-banner" aria-label="Official BIE school website">
        <div className="usa-banner__header">
          <div className="usa-banner__inner">
            <div className="grid-col-fill tablet:grid-col-auto">
              <p className="usa-banner__header-text">
                An official Bureau of Indian Education school website (USWDS)
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Developer School Switcher Bar */}
      <div className="school-poc-bar">
        <div className="grid-container display-flex flex-wrap flex-justify flex-align-center">
          <span>
            Acronym: <strong>{subdomain.toUpperCase()}</strong>
            {school?.schoolType ? ` (${school.schoolType.toUpperCase()})` : ""} •
            Hub: <code>{drupalBaseUrl}</code>
          </span>
          <div className="display-flex flex-wrap gap-1 margin-top-1 tablet:margin-top-0">
            {allSchools.map((s) => (
              <Link
                key={s.id}
                href={`/?school=${s.subdomain}`}
                className={s.subdomain === subdomain ? "is-active" : ""}
              >
                {s.subdomain.toUpperCase()}
                {s.schoolType ? ` (${s.schoolType.toUpperCase()})` : ""}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* USWDS School Header */}
      <header className="usa-header usa-header--basic school-header">
        <div className="usa-nav-container padding-y-2">
          <div className="display-flex flex-align-center flex-justify">
            <div className="display-flex flex-align-center">
              {school?.logoUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={school.logoUrl}
                  alt={`${school.name} logo`}
                  className="height-8 width-8 radius-md margin-right-2 bg-white padding-05"
                />
              )}
              <div className="usa-logo margin-0">
                <div className="display-flex flex-align-center gap-1 margin-bottom-05">
                  <span className="school-acronym-badge">
                    {subdomain.toUpperCase()}
                  </span>
                  {school && (
                    <span className="font-sans-3xs text-white">
                      {school.schoolTypeLabel}
                    </span>
                  )}
                </div>
                <em className="usa-logo__text">
                  <Link href="/">{school?.name ?? `Unknown School (${subdomain.toUpperCase()})`}</Link>
                </em>
              </div>
            </div>
            {school?.grades && (
              <span className="usa-tag bg-white text-ink">{school.grades}</span>
            )}
          </div>
        </div>
      </header>

      {/* USWDS Hero */}
      {school && (
        <section className="school-hero" aria-label="School introduction">
          <div className="grid-container">
            <div className="school-hero__callout">
              <h1 className="usa-hero__heading margin-top-0">
                {school.name}
              </h1>
              {school.tagline && (
                <p className="font-sans-md margin-bottom-2">{school.tagline}</p>
              )}
              <div className="font-sans-xs">
                {school.address && <span>{school.address}</span>}
                {school.address && school.phone && <span> • </span>}
                {school.phone && <span>{school.phone}</span>}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Main Content */}
      <main id="main-content" className="usa-section flex-1">
        <div className="grid-container">
          {fetchError ? (
            <div className="usa-alert usa-alert--warning">
              <div className="usa-alert__body">
                <h2 className="usa-alert__heading">
                  Drupal 11 backend not reachable
                </h2>
                <p className="usa-alert__text">{fetchError}</p>
              </div>
            </div>
          ) : !school ? (
            <div className="usa-alert usa-alert--info">
              <div className="usa-alert__body">
                <h2 className="usa-alert__heading">
                  No school configured for acronym &ldquo;{subdomain.toUpperCase()}&rdquo;
                </h2>
                <p className="usa-alert__text">
                  Create a term in Drupal&apos;s <strong>Schools</strong>{" "}
                  vocabulary with <code>field_subdomain = {subdomain}</code>.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid-row grid-gap">
              <div className="tablet:grid-col-8">
                <h2 className="school-section-heading">
                  School News &amp; Announcements
                </h2>
                {articles.length === 0 ? (
                  <p>No articles published for {school.name} yet.</p>
                ) : (
                  <ul className="usa-card-group">
                    {articles.map((node) => (
                      <li key={node.id} className="usa-card tablet:grid-col-12">
                        <div className="usa-card__container">
                          <div className="usa-card__header">
                            <h3 className="usa-card__heading">
                              <Link
                                href={
                                  node.path?.alias ||
                                  `/node/${node.drupal_internal__nid}`
                                }
                                className="school-link text-no-underline"
                              >
                                {node.title}
                              </Link>
                            </h3>
                          </div>
                          {node.body?.processed && (
                            <div
                              className="usa-card__body"
                              dangerouslySetInnerHTML={{
                                __html: node.body.processed,
                              }}
                            />
                          )}
                          <div className="usa-card__footer">
                            <Link
                              href={
                                node.path?.alias ||
                                `/node/${node.drupal_internal__nid}`
                              }
                              className="usa-button school-btn-primary"
                            >
                              Read more
                            </Link>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <aside className="tablet:grid-col-4">
                <div className="usa-summary-box">
                  <div className="usa-summary-box__body">
                    <h2 className="usa-summary-box__heading">School Pages</h2>
                    <div className="usa-summary-box__text">
                      {pages.length === 0 ? (
                        <p>No pages published yet.</p>
                      ) : (
                        <ul className="usa-list">
                          {pages.map((node) => (
                            <li key={node.id}>
                              <Link
                                href={
                                  node.path?.alias ||
                                  `/node/${node.drupal_internal__nid}`
                                }
                                className="school-link"
                              >
                                {node.title}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </div>
              </aside>
            </div>
          )}
        </div>
      </main>

      {/* USWDS Identifier Footer */}
      <div className="usa-identifier school-identifier">
        <section
          className="usa-identifier__section usa-identifier__section--masthead"
          aria-label="School identifier"
        >
          <div className="usa-identifier__container">
            <div className="usa-identifier__identity">
              <p className="usa-identifier__identity-domain">
                {subdomain.toLowerCase()}.bieschool.website
              </p>
              <p className="usa-identifier__identity-disclaimer">
                {school?.name ?? "BIE School"} • Powered by Drupal 11 &amp; Next.js USWDS
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
