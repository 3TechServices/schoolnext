interface MediaEntity {
  type?: string;
  name?: string;
  field_media_oembed_video?: string | null;
  field_media_image?: {
    uri?: { url?: string };
    meta?: { alt?: string };
  } | null;
}

interface SpotlightSectionProps {
  title?: string | null;
  descriptionHtml?: string | null;
  media?: MediaEntity | null;
  drupalBaseUrl: string;
}

function toEmbedUrl(rawUrl: string): string | null {
  try {
    const url = new URL(rawUrl);
    const host = url.hostname.toLowerCase();

    if (host.includes("youtube.com")) {
      const videoId =
        url.searchParams.get("v") ||
        (url.pathname.startsWith("/embed/")
          ? url.pathname.split("/embed/")[1]?.split("/")[0]
          : url.pathname.startsWith("/shorts/")
            ? url.pathname.split("/shorts/")[1]?.split("/")[0]
            : null);
      if (videoId) {
        return `https://www.youtube-nocookie.com/embed/${videoId}`;
      }
    }

    if (host === "youtu.be") {
      const videoId = url.pathname.replace(/^\//, "").split("/")[0];
      if (videoId) {
        return `https://www.youtube-nocookie.com/embed/${videoId}`;
      }
    }

    if (host.includes("vimeo.com")) {
      const videoId = url.pathname.replace(/^\//, "").split("/")[0];
      if (videoId && /^\d+$/.test(videoId)) {
        return `https://player.vimeo.com/video/${videoId}`;
      }
    }
  } catch {
    return null;
  }
  return null;
}

export function SpotlightSection({
  title,
  descriptionHtml,
  media,
  drupalBaseUrl,
}: SpotlightSectionProps) {
  const cleanTitle = (title ?? "").trim();
  const cleanDesc = (descriptionHtml ?? "").trim();
  const hasDesc =
    cleanDesc.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, "").trim().length > 0;

  const videoUrl = media?.field_media_oembed_video?.trim() || null;
  const embedUrl = videoUrl ? toEmbedUrl(videoUrl) : null;

  const rawImgUrl = media?.field_media_image?.uri?.url;
  const imageUrl = rawImgUrl
    ? rawImgUrl.startsWith("http")
      ? rawImgUrl
      : `${drupalBaseUrl}${rawImgUrl}`
    : null;
  const imageAlt =
    media?.field_media_image?.meta?.alt || media?.name || cleanTitle || "Featured media";

  if (!cleanTitle && !hasDesc && !embedUrl && !imageUrl) {
    return null;
  }

  return (
    <section
      className="school-spotlight"
      aria-label={cleanTitle || "Featured Spotlight"}
    >
      <div className="grid-container">
        <div className="grid-row grid-gap-lg flex-align-center">
          {(cleanTitle || hasDesc) && (
            <div
              className={
                embedUrl || imageUrl
                  ? "tablet:grid-col-5 margin-bottom-3 tablet:margin-bottom-0"
                  : "tablet:grid-col-12"
              }
            >
              {cleanTitle && (
                <h2 className="school-spotlight__title">{cleanTitle}</h2>
              )}
              {hasDesc && (
                <div
                  className="school-spotlight__body"
                  dangerouslySetInnerHTML={{ __html: cleanDesc }}
                />
              )}
            </div>
          )}

          {(embedUrl || imageUrl) && (
            <div
              className={
                cleanTitle || hasDesc
                  ? "tablet:grid-col-7"
                  : "tablet:grid-col-12"
              }
            >
              {embedUrl ? (
                <div className="school-spotlight__video-wrap">
                  <iframe
                    src={embedUrl}
                    title={media?.name || cleanTitle || "Featured Video"}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : imageUrl ? (
                <div className="school-spotlight__image-wrap">
                  <img
                    src={imageUrl}
                    alt={imageAlt}
                    className="school-spotlight__image"
                  />
                </div>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
