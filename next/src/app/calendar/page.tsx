import { headers } from "next/headers";
import Link from "next/link";
import type { DrupalNode } from "next-drupal";
import { EventsSection } from "@/components/EventsSection";
import { GoogleTag } from "@/components/GoogleTag";
import { GovBanner } from "@/components/GovBanner";
import { SchoolFooter } from "@/components/SchoolFooter";
import { SchoolHeader } from "@/components/SchoolHeader";
import { drupal, drupalBaseUrl } from "@/lib/drupal";
import { getIdentifierSettings, getSchoolBySubdomain, getSchoolMenu, resolveSubdomain } from "@/lib/school";

export const dynamic = "force-dynamic";

export default async function CalendarPage({
  searchParams,
}: {
  searchParams: Promise<{ school?: string }>;
}) {
  const hdrs = await headers();
  const { school: querySchool } = await searchParams;
  const subdomain = resolveSubdomain(hdrs.get("host"), querySchool);
  const [school, menuItems, identifier] = await Promise.all([
    getSchoolBySubdomain(subdomain),
    getSchoolMenu(subdomain),
    getIdentifierSettings(),
  ]);
  const showFederalBranding = school?.schoolType !== "tcs";

  let events: DrupalNode[] = [];
  if (school) {
    events = await drupal.getResourceCollection<DrupalNode[]>("node--events", {
      params: {
        "filter[status]": 1,
        "filter[field_school.field_subdomain]": school.subdomain,
        include:
          "field_event_type,field_event_details,field_event_details.field_event_dates_start_end",
        sort: "-created",
      },
    });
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

      <main className="flex-1">
        <div className="grid-container padding-top-3">
          <Link href="/" className="school-link">
            ← Back to {school?.name ?? "Home"}
          </Link>
        </div>

        {events.length === 0 ? (
          <div className="grid-container padding-y-4">
            <h1>School Calendar</h1>
            <p>No upcoming events scheduled yet.</p>
          </div>
        ) : (
          <EventsSection events={events} showMoreButton={false} />
        )}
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
