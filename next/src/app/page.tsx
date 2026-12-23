import { headers } from "next/headers";
import Link from "next/link";
import type { DrupalNode } from "next-drupal";
import { EventsSection } from "@/components/EventsSection";
import { GovBanner } from "@/components/GovBanner";
import { NewsSection } from "@/components/NewsSection";
import { SchoolFooter } from "@/components/SchoolFooter";
import { SchoolHeader } from "@/components/SchoolHeader";
import { drupal, drupalBaseUrl } from "@/lib/drupal";
import {
  getAllSchools,
  getSchoolBySubdomain,
  resolveSubdomain,
  type SchoolConfig,
} from "@/lib/school";

export const dynamic = "force-dynamic";

const NAV_ITEMS = [
  "Our School",
  "Enroll",
  "Student Life",
  "Services",
  "Athletics",
];

const RESOURCES = [
  {
    title: "NASIS Parent Portal",
    description: "Check student grades, attendance, and schedules.",
  },
  {
    title: "School Calendar",
    description: "View upcoming academic dates, breaks, and events.",
  },
  {
    title: "Breakfast & Lunch Menu",
    description: "Monthly nutrition and cafeteria meal schedules.",
  },
  {
    title: "Staff Directory",
    description: "Contact teachers, counselors, and school leadership.",
  },
];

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
  let homePage: DrupalNode | null = null;
  let events: DrupalNode[] = [];
  let news: DrupalNode[] = [];
  let articles: DrupalNode[] = [];
  let pages: DrupalNode[] = [];
  let fetchError: string | null = null;

  try {
    [school, allSchools] = await Promise.all([
      getSchoolBySubdomain(subdomain),
      getAllSchools(),
    ]);

    if (school) {
      const [homePages, eventList, newsList, articleList, pageList] = await Promise.all([
        drupal.getResourceCollection<DrupalNode[]>("node--home_page", {
          params: {
            "filter[status]": 1,
            "filter[field_school.field_subdomain]": school.subdomain,
            include: [
              "field_hero_image",
              "field_events_items",
              "field_events_items.field_event_type",
              "field_events_items.field_event_details",
              "field_news_items",
              "field_news_items.field_news_images.field_media_image_1",
              "field_news_items.field_type",
            ].join(","),
            "page[limit]": 1,
          },
        }),
        drupal.getResourceCollection<DrupalNode[]>("node--events", {
          params: {
            "filter[status]": 1,
            "filter[field_school.field_subdomain]": school.subdomain,
            include: "field_event_type,field_event_details",
            sort: "field_event_details.field_start_date",
            "page[limit]": 3,
          },
        }),
        drupal.getResourceCollection<DrupalNode[]>("node--news", {
          params: {
            "filter[status]": 1,
            "filter[field_school.field_subdomain]": school.subdomain,
            include: "field_news_images.field_media_image_1,field_type",
            sort: "-field_news_date",
            "page[limit]": 3,
          },
        }),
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
      homePage = homePages[0] ?? null;
      const curatedEvents = Array.isArray(homePage?.field_events_items)
        ? homePage.field_events_items.filter((e: DrupalNode) => e?.status !== false)
        : [];
      const curatedNews = Array.isArray(homePage?.field_news_items)
        ? homePage.field_news_items.filter((n: DrupalNode) => n?.status !== false)
        : [];
      events = curatedEvents.length > 0 ? curatedEvents : eventList;
      news = curatedNews.length > 0 ? curatedNews : newsList;
      articles = articleList;
      pages = pageList;
    }
  } catch (err) {
    fetchError =
      err instanceof Error ? err.message : "Unable to connect to Drupal 11.";
  }

  const rawHeroUrl: string | undefined = homePage?.field_hero_image?.uri?.url;
  const heroImageUrl = rawHeroUrl
    ? rawHeroUrl.startsWith("http")
      ? rawHeroUrl
      : `${drupalBaseUrl}${rawHeroUrl}`
    : null;
  const heroTextHtml: string = (homePage?.field_hero_text?.processed ?? "").trim();
  const hasHeroText =
    heroTextHtml.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, "").trim().length > 0;

  const primary = school?.primaryColor ?? "#1B2B85";
  const secondary = school?.secondaryColor ?? "#A9AEB1";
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
      {/* USWDS Official Government / BIE Banner (BOS schools only) */}
      {showFederalBranding && <GovBanner />}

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

      {/* USWDS School Extended Header (matching sis.bie.edu) */}
      <SchoolHeader
        school={school}
        subdomain={subdomain}
        drupalBaseUrl={drupalBaseUrl}
      />

      {/* USWDS Hero (driven by Home Page content type when available) */}
      {school && (
        <section
          className="usa-hero school-hero"
          aria-label="School hero"
          style={
            heroImageUrl
              ? { backgroundImage: `url("${heroImageUrl}")` }
              : undefined
          }
        >
          <div className="grid-container">
            {hasHeroText ? (
              <div
                className="usa-hero__callout school-hero__callout"
                dangerouslySetInnerHTML={{ __html: heroTextHtml }}
              />
            ) : !homePage ? (
              <div className="school-hero__callout">
                <h1 className="usa-hero__heading margin-top-0">
                  {school.name}
                </h1>
                {school.tagline && (
                  <p className="font-sans-md margin-bottom-2">{school.tagline}</p>
                )}
                <div className="font-sans-xs">
                  {school.fullAddress && <span>{school.fullAddress}</span>}
                  {school.fullAddress && school.phone && <span> • </span>}
                  {school.phone && <span>{school.phone}</span>}
                </div>
              </div>
            ) : null}
          </div>
        </section>
      )}

      {/* School Calendar (3 upcoming events from node--events) */}
      {school && <EventsSection events={events} />}

      {/* Resources Band (matching taki.bie.edu / lvn.bie.edu) */}
      {school && (
        <section className="school-resources" aria-label="Resources">
          <div className="grid-container">
            <h2 className="text-center margin-top-0 margin-bottom-3 text-white">
              Resources
            </h2>
            <div className="grid-row grid-gap">
              {RESOURCES.map((res) => (
                <div
                  key={res.title}
                  className="tablet:grid-col-3 margin-bottom-2 tablet:margin-bottom-0"
                >
                  <div className="school-resources__card">
                    <h3 className="font-sans-md">{res.title}</h3>
                    <p className="font-sans-xs margin-bottom-0">
                      {res.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* School News (3 latest news items from node--news) */}
      {school && <NewsSection news={news} drupalBaseUrl={drupalBaseUrl} />}

      {/* Main Content: Articles & School Pages */}
      <main id="news" className="usa-section flex-1">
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
                <h2 className="school-section-heading">News</h2>
                {articles.length === 0 ? (
                  <p>No news published for {school.name} yet.</p>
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

      {/* USWDS Medium Footer + Return to top + BOS-only Identifier */}
      <SchoolFooter
        school={school}
        subdomain={subdomain}
        drupalBaseUrl={drupalBaseUrl}
      />
    </div>
  );
}
