import Link from "next/link";

export interface ResourceLink {
  uri?: string;
  title?: string;
}

export interface ResourcesParagraph {
  field_home_resources_links?: ResourceLink[] | null;
  field_resources_section_backgrou?: {
    field_media_image?: {
      uri?: { url?: string };
    } | null;
  } | null;
  field_resources_body_image?: {
    name?: string;
    field_media_image?: {
      uri?: { url?: string };
      meta?: { alt?: string };
    } | null;
  } | null;
}

interface ResourcesSectionProps {
  resources?: ResourcesParagraph | null;
  drupalBaseUrl: string;
}

function normalizeDrupalUri(rawUri?: string): string {
  if (!rawUri || rawUri === "internal:#") return "#";
  if (rawUri.startsWith("internal:")) {
    const path = rawUri.slice("internal:".length);
    return path.startsWith("/") || path.startsWith("#") ? path : `/${path}`;
  }
  if (rawUri.startsWith("entity:node/")) {
    return `/node/${rawUri.slice("entity:node/".length)}`;
  }
  return rawUri;
}

function resolveFileUrl(rawUrl: string | undefined, drupalBaseUrl: string): string | null {
  if (!rawUrl) return null;
  return rawUrl.startsWith("http") ? rawUrl : `${drupalBaseUrl}${rawUrl}`;
}

export function ResourcesSection({
  resources,
  drupalBaseUrl,
}: ResourcesSectionProps) {
  if (!resources) {
    return null;
  }

  const links = (resources.field_home_resources_links ?? []).filter(
    (link) => link?.title
  );
  const bgUrl = resolveFileUrl(
    resources.field_resources_section_backgrou?.field_media_image?.uri?.url,
    drupalBaseUrl
  );
  const bodyImgUrl = resolveFileUrl(
    resources.field_resources_body_image?.field_media_image?.uri?.url,
    drupalBaseUrl
  );
  const bodyImgAlt =
    resources.field_resources_body_image?.field_media_image?.meta?.alt ||
    resources.field_resources_body_image?.name ||
    "School resources";

  if (links.length === 0 && !bodyImgUrl) {
    return null;
  }

  return (
    <section
      className="school-resources"
      aria-label="Resources"
      style={bgUrl ? { backgroundImage: `url(${bgUrl})` } : undefined}
    >
      <div className="grid-container">
        <h2 className="school-resources__heading">Resources</h2>

        <div className="grid-row grid-gap-lg flex-align-center">
          {links.length > 0 && (
            <div
              className={
                bodyImgUrl
                  ? "tablet:grid-col-6 margin-bottom-3 tablet:margin-bottom-0"
                  : "tablet:grid-col-12"
              }
            >
              <ul className="school-resources__links">
                {links.map((link, idx) => {
                  const href = normalizeDrupalUri(link.uri);
                  const isExternal =
                    href.startsWith("http://") || href.startsWith("https://");

                  return (
                    <li key={`${link.title}-${idx}`}>
                      {isExternal ? (
                        <a href={href} className="school-resources__btn">
                          {link.title}
                        </a>
                      ) : (
                        <Link href={href} className="school-resources__btn">
                          {link.title}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {bodyImgUrl && (
            <div
              className={
                links.length > 0 ? "tablet:grid-col-6" : "tablet:grid-col-12"
              }
            >
              <div className="school-resources__media">
                <img
                  src={bodyImgUrl}
                  alt={bodyImgAlt}
                  className="school-resources__img"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
