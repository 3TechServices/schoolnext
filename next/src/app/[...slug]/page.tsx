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
  const showFederalBranding = school?.schoolType !== "tcs";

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
      {showFederalBranding && (
        <section className="usa-banner" aria-label="Official BIE school website">
          <div className="usa-banner__header">
            <div className="usa-banner__inner">
              <div className="grid-col-fill tablet:grid-col-auto">
                <p className="usa-banner__header-text">
                  An official website of the United States government (USWDS)
                </p>
              </div>
            </div>
          </div>
        </section>
      )}
      <header className="usa-header usa-header--basic school-header">
        <div className="usa-nav-container padding-y-2 display-flex flex-align-center flex-justify">
          <div className="usa-logo margin-0">
            <em className="usa-logo__text">
              <Link href="/">{school?.name ?? "SchoolNext"}</Link>
            </em>
          </div>
          {school?.grades && (
            <span className="usa-tag bg-white text-ink">{school.grades}</span>
          )}
        </div>
      </header>

      <main className="usa-section flex-1">
        <div className="grid-container">
          <Link href="/" className="school-link">
            ← Back to {school?.name ?? "Home"}
          </Link>
          <article className="margin-top-3 usa-prose">
            <p className="text-uppercase font-sans-3xs text-base">
              {type.replace("node--", "")}
            </p>
            <h1>{node.title}</h1>
            {node.body?.processed && (
              <div
                className="margin-top-3"
                dangerouslySetInnerHTML={{ __html: node.body.processed }}
              />
            )}
          </article>
        </div>
      </main>

      {showFederalBranding ? (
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
                  An official website of the{" "}
                  <a href="https://www.bie.edu">Bureau of Indian Education</a>{" "}
                  and the{" "}
                  <a href="https://www.doi.gov">
                    U.S. Department of the Interior
                  </a>
                </p>
              </div>
            </div>
          </section>
        </div>
      ) : (
        <footer
          className="padding-y-3 text-white"
          style={{
            marginTop: "auto",
            backgroundColor: "var(--school-primary-dark)",
            borderTop: "4px solid var(--school-secondary)",
          }}
        >
          <div className="grid-container font-sans-xs">
            <strong>{school?.name}</strong> • Tribally Controlled School (TCS) •{" "}
            {subdomain.toLowerCase()}.bieschool.website
          </div>
        </footer>
      )}
    </div>
  );
}
