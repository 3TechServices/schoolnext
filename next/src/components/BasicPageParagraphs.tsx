interface MediaItem {
  type?: string;
  name?: string;
  field_media_oembed_video?: string | null;
  field_media_image?: {
    uri?: { url?: string };
    meta?: { alt?: string };
    resourceIdObjMeta?: { alt?: string };
  } | null;
}

export interface BasicPageParagraph {
  id: string;
  type: string;
  field_paragraph_body?: { processed?: string } | null;
  field_paragraph_image?: MediaItem | null;
  field_paragraph_images?: MediaItem[] | null;
  field_aspect_ratio?: string | null;
}

function resolveMediaUrl(rawUrl: string | undefined, drupalBaseUrl: string): string | null {
  if (!rawUrl) return null;
  return rawUrl.startsWith("http") ? rawUrl : `${drupalBaseUrl}${rawUrl}`;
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
      if (videoId) return `https://www.youtube-nocookie.com/embed/${videoId}`;
    }
    if (host === "youtu.be") {
      const videoId = url.pathname.replace(/^\//, "").split("/")[0];
      if (videoId) return `https://www.youtube-nocookie.com/embed/${videoId}`;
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

function aspectRatioCss(ratio?: string | null): string {
  if (ratio === "4x3") return "4 / 3";
  if (ratio === "3x4") return "3 / 4";
  return "16 / 9";
}

function MediaBlock({
  media,
  drupalBaseUrl,
  aspectRatio,
}: {
  media?: MediaItem | null;
  drupalBaseUrl: string;
  aspectRatio?: string;
}) {
  if (!media) return null;

  const videoUrl = media.field_media_oembed_video?.trim();
  const embedUrl = videoUrl ? toEmbedUrl(videoUrl) : null;
  if (embedUrl) {
    return (
      <div className="school-page-sections__video-wrap">
        <iframe
          src={embedUrl}
          title={media.name || "Embedded video"}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }

  const imgUrl = resolveMediaUrl(media.field_media_image?.uri?.url, drupalBaseUrl);
  if (!imgUrl) return null;

  const alt =
    media.field_media_image?.resourceIdObjMeta?.alt ||
    media.field_media_image?.meta?.alt ||
    media.name ||
    "";

  return (
    <div
      className="school-page-sections__img-wrap"
      style={aspectRatio ? { aspectRatio } : undefined}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={imgUrl}
        alt={alt}
        className={
          aspectRatio
            ? "school-page-sections__img school-page-sections__img--cover"
            : "school-page-sections__img"
        }
      />
    </div>
  );
}

export function BasicPageParagraphs({
  paragraphs,
  drupalBaseUrl,
}: {
  paragraphs?: BasicPageParagraph[] | null;
  drupalBaseUrl: string;
}) {
  if (!paragraphs || paragraphs.length === 0) {
    return null;
  }

  return (
    <div className="school-page-sections margin-top-4">
      {paragraphs.map((item) => {
        const bodyHtml = item.field_paragraph_body?.processed ?? "";
        const ratio = aspectRatioCss(item.field_aspect_ratio);

        switch (item.type) {
          case "paragraph--text":
            return bodyHtml ? (
              <section key={item.id} className="school-page-sections__block usa-prose">
                <div dangerouslySetInnerHTML={{ __html: bodyHtml }} />
              </section>
            ) : null;

          case "paragraph--full_width_image_video":
            return (
              <section key={item.id} className="school-page-sections__block">
                <MediaBlock media={item.field_paragraph_image} drupalBaseUrl={drupalBaseUrl} />
              </section>
            );

          case "paragraph--text_with_image_left_50_50_":
            return (
              <section key={item.id} className="school-page-sections__block">
                <div className="grid-row grid-gap-lg flex-align-center">
                  <div className="tablet:grid-col-6 margin-bottom-2 tablet:margin-bottom-0">
                    <MediaBlock media={item.field_paragraph_image} drupalBaseUrl={drupalBaseUrl} />
                  </div>
                  <div className="tablet:grid-col-6 usa-prose">
                    {bodyHtml && <div dangerouslySetInnerHTML={{ __html: bodyHtml }} />}
                  </div>
                </div>
              </section>
            );

          case "paragraph--text_with_image_right_50_50_":
            return (
              <section key={item.id} className="school-page-sections__block">
                <div className="grid-row grid-gap-lg flex-align-center">
                  <div className="tablet:grid-col-6 usa-prose margin-bottom-2 tablet:margin-bottom-0">
                    {bodyHtml && <div dangerouslySetInnerHTML={{ __html: bodyHtml }} />}
                  </div>
                  <div className="tablet:grid-col-6">
                    <MediaBlock media={item.field_paragraph_image} drupalBaseUrl={drupalBaseUrl} />
                  </div>
                </div>
              </section>
            );

          case "paragraph--two_images_50_50": {
            const images = (item.field_paragraph_images ?? []).slice(0, 2);
            if (images.length === 0) return null;
            return (
              <section key={item.id} className="school-page-sections__block">
                <div className="grid-row grid-gap">
                  {images.map((img, idx) => (
                    <div
                      key={`${item.id}-${idx}`}
                      className="tablet:grid-col-6 margin-bottom-2 tablet:margin-bottom-0"
                    >
                      <MediaBlock
                        media={img}
                        drupalBaseUrl={drupalBaseUrl}
                        aspectRatio={ratio}
                      />
                    </div>
                  ))}
                </div>
              </section>
            );
          }

          case "paragraph--three_images_33_33_33": {
            const images = (item.field_paragraph_images ?? []).slice(0, 3);
            if (images.length === 0) return null;
            return (
              <section key={item.id} className="school-page-sections__block">
                <div className="grid-row grid-gap">
                  {images.map((img, idx) => (
                    <div
                      key={`${item.id}-${idx}`}
                      className="tablet:grid-col-4 margin-bottom-2 tablet:margin-bottom-0"
                    >
                      <MediaBlock
                        media={img}
                        drupalBaseUrl={drupalBaseUrl}
                        aspectRatio={ratio}
                      />
                    </div>
                  ))}
                </div>
              </section>
            );
          }

          default:
            return null;
        }
      })}
    </div>
  );
}
