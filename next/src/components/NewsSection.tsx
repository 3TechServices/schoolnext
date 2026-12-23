import Link from "next/link";
import type { DrupalNode } from "next-drupal";

function formatNewsDate(iso?: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function NewsSection({
  news,
  drupalBaseUrl,
  showMoreButton = true,
}: {
  news: DrupalNode[];
  drupalBaseUrl: string;
  showMoreButton?: boolean;
}) {
  if (news.length === 0) {
    return null;
  }

  return (
    <section className="school-news" aria-label="News">
      <div className="grid-container">
        <h2 className="school-section-heading text-center">News</h2>

        <ul className="usa-card-group">
          {news.map((item) => {
            const rawImg =
              item.field_news_images?.field_media_image_1?.uri?.url;
            const imgUrl = rawImg
              ? rawImg.startsWith("http")
                ? rawImg
                : `${drupalBaseUrl}${rawImg}`
              : null;
            const imgAlt =
              item.field_news_images?.field_media_image_1?.resourceIdObjMeta
                ?.alt || item.title;
            const dateStr = formatNewsDate(item.field_news_date);
            const href =
              item.path?.alias || `/node/${item.drupal_internal__nid}`;

            return (
              <li key={item.id} className="usa-card tablet:grid-col-4">
                <div className="usa-card__container">
                  <div className="usa-card__header">
                    <h3 className="usa-card__heading">
                      <Link href={href} className="school-link text-no-underline">
                        {item.title}
                      </Link>
                    </h3>
                  </div>

                  {imgUrl && (
                    <div className="usa-card__media">
                      <div className="usa-card__img">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={imgUrl} alt={imgAlt} />
                      </div>
                    </div>
                  )}

                  <div className="usa-card__body">
                    {dateStr && (
                      <ul className="usa-icon-list margin-y-1">
                        <li className="usa-icon-list__item">
                          <div className="usa-icon-list__icon">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="18"
                              height="18"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <rect
                                x="3"
                                y="4"
                                width="18"
                                height="18"
                                rx="2"
                                ry="2"
                              />
                              <line x1="16" y1="2" x2="16" y2="6" />
                              <line x1="8" y1="2" x2="8" y2="6" />
                              <line x1="3" y1="10" x2="21" y2="10" />
                            </svg>
                          </div>
                          <div className="usa-icon-list__content">
                            <time dateTime={item.field_news_date}>
                              {dateStr}
                            </time>
                          </div>
                        </li>
                      </ul>
                    )}

                    {item.body?.processed && (
                      <div
                        dangerouslySetInnerHTML={{
                          __html: item.body.processed,
                        }}
                      />
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        {showMoreButton && (
          <div className="text-center margin-top-2">
            <Link
              href="/news"
              className="usa-button usa-button--big usa-button--outline"
            >
              More News
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
