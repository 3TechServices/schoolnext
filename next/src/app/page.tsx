import { headers } from "next/headers";
import Link from "next/link";
import type { DrupalMenuItem, DrupalNode } from "next-drupal";
import { CallToActionSection } from "@/components/CallToActionSection";
import { EventsSection } from "@/components/EventsSection";
import { GoogleTag } from "@/components/GoogleTag";
import { GovBanner } from "@/components/GovBanner";
import { NewsSection } from "@/components/NewsSection";
import { ResourcesSection } from "@/components/ResourcesSection";
import { SchoolFooter } from "@/components/SchoolFooter";
import { SchoolHeader } from "@/components/SchoolHeader";
import { SpotlightSection } from "@/components/SpotlightSection";
import { drupal, drupalBaseUrl } from "@/lib/drupal";
import {
  getAllSchools,
  getIdentifierSettings,
  getSchoolBySubdomain,
  getSchoolMenu,
  resolveSubdomain,
  type IdentifierSettings,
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
  let menuItems: DrupalMenuItem[] = [];
  let identifier: IdentifierSettings | null = null;
  let homePage: DrupalNode | null = null;
  let events: DrupalNode[] = [];
  let news: DrupalNode[] = [];
  let fetchError: string | null = null;

  try {
    [school, allSchools, menuItems, identifier] = await Promise.all([
      getSchoolBySubdomain(subdomain),
      getAllSchools(),
      getSchoolMenu(subdomain),
      getIdentifierSettings(),
    ]);

    if (school) {
      const [homePages, eventList, newsList] = await Promise.all([
        drupal.getResourceCollection<DrupalNode[]>("node--home_page", {
          params: {
            "filter[status]": 1,
            "filter[field_school.field_subdomain]": school.subdomain,
            include:
              "field_hero_image,field_call_to_action_information,field_video,field_video.field_media_image,field_resources_section,field_resources_section.field_resources_section_backgrou,field_resources_section.field_resources_section_backgrou.field_media_image,field_resources_section.field_resources_body_image,field_resources_section.field_resources_body_image.field_media_image",
            "page[limit]": 1,
          },
        }),
        drupal.getResourceCollection<DrupalNode[]>("node--events", {
          params: {
            "filter[status]": 1,
            "filter[field_school.field_subdomain]": school.subdomain,
            include:
              "field_event_type,field_event_details,field_event_details.field_event_dates_start_end",
            sort: "-created",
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
      ]);
      homePage = homePages[0] ?? null;
      events = homePage?.field_show_events === false ? [] : eventList;
      news = homePage?.field_show_news === false ? [] : newsList;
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
      <GoogleTag tagId={school?.googleTagId} />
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
        menuItems={menuItems}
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

      {/* Call to Action (overlapping bottom of Hero) */}
      {school && (
        <CallToActionSection
          title={homePage?.field_call_to_action_title}
          items={homePage?.field_call_to_action_information}
        />
      )}

      {/* Featured Spotlight (Media / Video + Description) */}
      {school && (
        <SpotlightSection
          title={homePage?.field_media_title}
          descriptionHtml={homePage?.field_media_description?.processed}
          media={homePage?.field_video}
          drupalBaseUrl={drupalBaseUrl}
        />
      )}

      {/* School Calendar (3 upcoming events from node--events) */}
      {school && <EventsSection events={events} />}

      {/* Resources (from node--home_page field_resources_section) */}
      {school && (
        <ResourcesSection
          resources={homePage?.field_resources_section}
          drupalBaseUrl={drupalBaseUrl}
        />
      )}

      {/* School News (3 latest news items from node--news) */}
      {school && <NewsSection news={news} drupalBaseUrl={drupalBaseUrl} />}

      {/* Status / Error Banner (when backend is unreachable or school is missing) */}
      <main className="flex-1">
        {(fetchError || !school) && (
          <div className="usa-section">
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
              ) : (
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
              )}
            </div>
          </div>
        )}
      </main>

      {/* USWDS Medium Footer + Return to top + BOS-only Identifier */}
      <SchoolFooter
        school={school}
        subdomain={subdomain}
        drupalBaseUrl={drupalBaseUrl}
        identifier={identifier}
      />
    </div>
  );
}
