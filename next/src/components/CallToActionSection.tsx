import Link from "next/link";

export interface CallToActionItem {
  id?: string;
  field__call_to_action_font_aweso?: string | null;
  field_call_to_action_links?: {
    uri?: string;
    title?: string;
  } | null;
}

interface CallToActionSectionProps {
  title?: string | null;
  items?: CallToActionItem[] | null;
}

function normalizeDrupalUri(rawUri?: string): string {
  if (!rawUri) return "#";
  if (rawUri === "internal:#") return "#";
  if (rawUri.startsWith("internal:")) {
    const path = rawUri.slice("internal:".length);
    return path.startsWith("/") || path.startsWith("#") ? path : `/${path}`;
  }
  if (rawUri.startsWith("entity:node/")) {
    return `/node/${rawUri.slice("entity:node/".length)}`;
  }
  return rawUri;
}

function CtaIcon({ iconClass }: { iconClass?: string | null }) {
  const name = (iconClass ?? "").toLowerCase();

  if (name.includes("file") || name.includes("signature") || name.includes("pen")) {
    return (
      <svg
        className="school-cta__icon"
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M14 10h22l12 12v32a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4V14a4 4 0 0 1 4-4Z"
          fill="#d6d9de"
        />
        <path d="M36 10v12h12L36 10Z" fill="#b4b9c2" />
        <path
          d="M17 44c2.5-3 4.5 2 7 0s3.5-3.5 6-1"
          stroke="#ffffff"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M34 45.5 51.5 28a3.2 3.2 0 0 1 4.5 4.5L38.5 50l-6.5 2 2-6.5Z"
          fill="#9aa0a9"
        />
      </svg>
    );
  }

  if (
    name.includes("computer") ||
    name.includes("desktop") ||
    name.includes("laptop") ||
    name.includes("monitor")
  ) {
    return (
      <svg
        className="school-cta__icon"
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
      >
        <rect x="6" y="14" width="36" height="26" rx="3" fill="#9aa0a9" />
        <rect x="10" y="18" width="28" height="18" rx="1" fill="#ffffff" />
        <path d="M20 40h8v6h6v4H14v-4h6v-6Z" fill="#b4b9c2" />
        <rect x="46" y="12" width="12" height="38" rx="2.5" fill="#d6d9de" />
        <circle cx="52" cy="42" r="2.2" fill="#9aa0a9" />
        <rect x="49" y="17" width="6" height="2.5" rx="1" fill="#9aa0a9" />
      </svg>
    );
  }

  if (name.includes("calendar") || name.includes("schedule") || name.includes("date")) {
    return (
      <svg
        className="school-cta__icon"
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
      >
        <rect x="10" y="14" width="44" height="40" rx="4" fill="#d6d9de" />
        <path d="M10 18a4 4 0 0 1 4-4h36a4 4 0 0 1 4 4v8H10v-8Z" fill="#9aa0a9" />
        <rect x="19" y="8" width="4" height="10" rx="2" fill="#9aa0a9" />
        <rect x="41" y="8" width="4" height="10" rx="2" fill="#9aa0a9" />
        <g fill="#ffffff">
          <rect x="17" y="31" width="6" height="5" rx="1" />
          <rect x="29" y="31" width="6" height="5" rx="1" />
          <rect x="41" y="31" width="6" height="5" rx="1" />
          <rect x="17" y="41" width="6" height="5" rx="1" />
          <rect x="29" y="41" width="6" height="5" rx="1" />
          <rect x="41" y="41" width="6" height="5" rx="1" />
        </g>
      </svg>
    );
  }

  // Default / star / student life icon
  return (
    <svg
      className="school-cta__icon"
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M32 14l4.9 10.6 11.6 1.5-8.5 8 2.2 11.5L32 40l-10.2 5.6L24 34.1l-8.5-8 11.6-1.5L32 14Z"
        fill="#9aa0a9"
      />
      <path
        d="M48 8l1.6 4.4L54 14l-4.4 1.6L48 20l-1.6-4.4L42 14l4.4-1.6L48 8Z"
        fill="#d6d9de"
      />
      <path
        d="M16 10l1.1 2.9L20 14l-2.9 1.1L16 18l-1.1-2.9L12 14l2.9-1.1L16 10Z"
        fill="#d6d9de"
      />
    </svg>
  );
}

export function CallToActionSection({ title, items }: CallToActionSectionProps) {
  const validItems = (items ?? []).filter(
    (item) => item?.field_call_to_action_links?.title
  );

  if (!title && validItems.length === 0) {
    return null;
  }

  return (
    <section
      className="school-cta"
      aria-label={title || "Call to Action"}
    >
      <div className="grid-container">
        <div className="school-cta__card">
          {title && <h2 className="school-cta__title">{title}</h2>}
          {validItems.length > 0 && (
            <div className="grid-row grid-gap school-cta__row">
              {validItems.map((item, idx) => {
                const label = item.field_call_to_action_links?.title ?? "";
                const href = normalizeDrupalUri(
                  item.field_call_to_action_links?.uri
                );
                const isExternal =
                  href.startsWith("http://") || href.startsWith("https://");

                return (
                  <div
                    key={item.id ?? `${label}-${idx}`}
                    className="grid-col-6 tablet:grid-col-fill school-cta__item"
                  >
                    {isExternal ? (
                      <a href={href} className="school-cta__link">
                        <CtaIcon iconClass={item.field__call_to_action_font_aweso} />
                        <span>{label}</span>
                      </a>
                    ) : (
                      <Link href={href} className="school-cta__link">
                        <CtaIcon iconClass={item.field__call_to_action_font_aweso} />
                        <span>{label}</span>
                      </Link>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
