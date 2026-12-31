import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { DrupalNode } from "next-drupal";
import { BasicPageParagraphs } from "@/components/BasicPageParagraphs";
import { GoogleTag } from "@/components/GoogleTag";
import { GovBanner } from "@/components/GovBanner";
import { SchoolFooter } from "@/components/SchoolFooter";
import { SchoolHeader } from "@/components/SchoolHeader";
import { drupal, drupalBaseUrl } from "@/lib/drupal";
import { getIdentifierSettings, getSchoolBySubdomain, getSchoolMenu, resolveSubdomain } from "@/lib/school";

export const dynamic = "force-dynamic";

const NODE_TYPES = ["node--article", "node--page", "node--events", "node--news", "node--personnel"];

export default async function DrupalSlugPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const path = `/${slug.join("/")}`;
  const hdrs = await headers();
  const subdomain = resolveSubdomain(hdrs.get("host"));

  const [translated, school, menuItems, identifier] = await Promise.all([
    drupal.translatePath(path),
    getSchoolBySubdomain(subdomain),
    getSchoolMenu(subdomain),
    getIdentifierSettings(),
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
      params:
        type === "node--page"
          ? {
              [`fields[${type}]`]:
                "title,path,body,created,field_basic_page_paragraph",
              include:
                "field_basic_page_paragraph,field_basic_page_paragraph.field_paragraph_image,field_basic_page_paragraph.field_paragraph_image.field_media_image,field_basic_page_paragraph.field_paragraph_images,field_basic_page_paragraph.field_paragraph_images.field_media_image",
            }
          : {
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
      {showFederalBranding && <GovBanner />}
      <GoogleTag tagId={school?.googleTagId} />
      <SchoolHeader
        school={school}
        subdomain={subdomain}
        drupalBaseUrl={drupalBaseUrl}
        menuItems={menuItems}
      />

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

          {type === "node--page" && (
            <BasicPageParagraphs
              paragraphs={node.field_basic_page_paragraph}
              drupalBaseUrl={drupalBaseUrl}
            />
          )}
        </div>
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
