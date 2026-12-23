import Link from "next/link";
import type { DrupalNode } from "next-drupal";

function formatDate(iso?: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatTime(iso?: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

export function EventsSection({
  events,
  showMoreButton = true,
}: {
  events: DrupalNode[];
  showMoreButton?: boolean;
}) {
  if (events.length === 0) {
    return null;
  }

  return (
    <section className="usa-section" aria-label="School Calendar">
      <div className="grid-container">
        <h2 className="school-section-heading text-center">School Calendar</h2>

        <ul className="usa-card-group">
          {events.map((event) => {
            const details = Array.isArray(event.field_event_details)
              ? event.field_event_details[0]
              : event.field_event_details;
            const dateGroup = Array.isArray(details?.field_event_dates_start_end)
              ? details.field_event_dates_start_end[0]
              : details?.field_event_dates_start_end;
            const startIso: string | undefined =
              dateGroup?.field_start_date ??
              details?.field_start_date ??
              details?.field_event_date;
            const endIso: string | undefined =
              dateGroup?.field_end_date ?? details?.field_end_date;
            const tz: string =
              dateGroup?.field_time_zone ?? details?.field_time_zone ?? "";
            const eventType: string = event.field_event_type?.name ?? "";
            const href =
              event.path?.alias || `/node/${event.drupal_internal__nid}`;

            return (
              <li key={event.id} className="usa-card tablet:grid-col-4">
                <div className="usa-card__container">
                  <header className="usa-card__header">
                    <h3 className="font-alt-lg margin-0">
                      <Link href={href} className="school-link text-no-underline">
                        {event.title}
                      </Link>
                    </h3>
                    {eventType && (
                      <span className="text-uppercase font-sans-3xs text-base-dark">
                        {eventType}
                      </span>
                    )}
                  </header>

                  <div className="usa-card__footer">
                    <div className="grid-row margin-y-1 flex-align-center">
                      <div className="grid-col-auto padding-right-2">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="40"
                          height="40"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="var(--school-primary)"
                          strokeWidth="1.75"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                          <line x1="16" y1="2" x2="16" y2="6" />
                          <line x1="8" y1="2" x2="8" y2="6" />
                          <line x1="3" y1="10" x2="21" y2="10" />
                        </svg>
                      </div>

                      <div className="grid-col-fill border-left text-left padding-left-2 font-sans-xs">
                        {startIso && (
                          <>
                            <strong>Start</strong>
                            <ul className="usa-list usa-list--unstyled margin-bottom-1">
                              <li>{formatDate(startIso)}</li>
                              <li>
                                {formatTime(startIso)} {tz}
                              </li>
                            </ul>
                          </>
                        )}
                        {endIso && (
                          <>
                            <strong>End</strong>
                            <ul className="usa-list usa-list--unstyled margin-bottom-0">
                              <li>{formatDate(endIso)}</li>
                              <li>
                                {formatTime(endIso)} {tz}
                              </li>
                            </ul>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        {showMoreButton && (
          <div className="text-center margin-top-2">
            <Link
              href="/calendar"
              className="usa-button usa-button--big usa-button--outline"
            >
              More Events
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
