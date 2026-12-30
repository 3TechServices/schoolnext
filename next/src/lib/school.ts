import type { DrupalMenuItem, DrupalTaxonomyTerm } from "next-drupal";
import { drupal, drupalBaseUrl } from "@/lib/drupal";

export interface HeaderLink {
  title: string;
  url: string;
  external: boolean;
}

export interface SchoolConfig {
  id: string;
  tid: number;
  name: string;
  subdomain: string;
  schoolType: "bos" | "tcs" | "";
  schoolTypeLabel: string;
  primaryColor: string;
  secondaryColor: string;
  tagline: string;
  grades: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  fullAddress: string;
  facebook: string;
  instagram: string;
  linkedin: string;
  twitter: string;
  youtube: string;
  googleTagId: string;
  headerLinks: HeaderLink[];
  logoUrl: string | null;
}

interface SchoolTerm extends DrupalTaxonomyTerm {
  field_subdomain?: string;
  field_school_type?: string;
  field_primary_color?: string;
  field_secondary_color?: string;
  field_tagline?: string;
  field_grades?: string;
  field_phone?: string;
  field_address?: string;
  field_city?: string;
  field_state?: string;
  field_zip?: string;
  field_facebook?: string;
  field_instagram?: string;
  field_linkedin?: string;
  field_twitter?: string;
  field_youtube?: string;
  field_google_tag_id?: string;
  field_header_links?: Array<{ uri?: string; title?: string }>;
  field_logo?: {
    uri?: { url?: string };
    resourceIdObjMeta?: { alt?: string };
  };
}

function getSchoolTypeLabel(type?: string): string {
  if (type === "bos") return "BOS — Bureau Operated School";
  if (type === "tcs") return "TCS — Tribally Controlled School";
  return "BIE School";
}

function mapSchoolTerm(term: SchoolTerm): SchoolConfig {
  const relLogo = term.field_logo?.uri?.url;
  const logoUrl = relLogo
    ? relLogo.startsWith("http")
      ? relLogo
      : `${drupalBaseUrl}${relLogo}`
    : null;

  const schoolType =
    term.field_school_type === "bos" || term.field_school_type === "tcs"
      ? term.field_school_type
      : "";

  const address = term.field_address ?? "";
  const city = term.field_city ?? "";
  const state = term.field_state ?? "";
  const zip = term.field_zip ?? "";
  const cityStateZip = [city, [state, zip].filter(Boolean).join(" ")]
    .filter(Boolean)
    .join(", ");
  const fullAddress = [address, cityStateZip].filter(Boolean).join(", ");

  return {
    id: term.id,
    tid: Number(term.drupal_internal__tid ?? 0),
    name: term.name,
    subdomain: term.field_subdomain ?? "lvn",
    schoolType,
    schoolTypeLabel: getSchoolTypeLabel(schoolType),
    primaryColor: term.field_primary_color ?? "#0f766e",
    secondaryColor: term.field_secondary_color ?? "#d97706",
    tagline: term.field_tagline ?? "",
    grades: term.field_grades ?? "",
    phone: term.field_phone ?? "",
    address,
    city,
    state,
    zip,
    fullAddress,
    facebook: term.field_facebook ?? "",
    instagram: term.field_instagram ?? "",
    linkedin: term.field_linkedin ?? "",
    twitter: term.field_twitter ?? "",
    youtube: term.field_youtube ?? "",
    googleTagId: (term.field_google_tag_id ?? "").trim(),
    headerLinks: (term.field_header_links ?? [])
      .filter((item) => item?.title && item?.uri)
      .map((item) => {
        const rawUri = item.uri ?? "#";
        let url = rawUri;
        if (rawUri === "internal:#") {
          url = "#";
        } else if (rawUri.startsWith("internal:")) {
          const p = rawUri.slice("internal:".length);
          url = p.startsWith("/") || p.startsWith("#") ? p : `/${p}`;
        } else if (rawUri.startsWith("entity:node/")) {
          url = `/node/${rawUri.slice("entity:node/".length)}`;
        }
        const external = url.startsWith("http://") || url.startsWith("https://");
        return {
          title: item.title ?? "",
          url,
          external,
        };
      }),
    logoUrl,
  };
}

export function resolveSubdomain(
  hostHeader: string | null,
  querySchool?: string | null
): string {
  if (querySchool && /^[a-z0-9-]+$/i.test(querySchool)) {
    return querySchool.toLowerCase();
  }
  if (!hostHeader) {
    return "lvn";
  }
  const hostname = hostHeader.split(":")[0].toLowerCase();
  if (
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname === "schoolnext.test" ||
    hostname === "bieschool.website" ||
    hostname === "www.bieschool.website"
  ) {
    return "lvn";
  }
  const parts = hostname.split(".");
  if (parts.length >= 3) {
    return parts[0];
  }
  return "lvn";
}

export async function getSchoolBySubdomain(
  subdomain: string
): Promise<SchoolConfig | null> {
  const terms = await drupal.getResourceCollection<SchoolTerm[]>(
    "taxonomy_term--schools",
    {
      params: {
        "filter[field_subdomain]": subdomain,
        include: "field_logo",
        "page[limit]": 1,
      },
    }
  );
  if (!terms.length) {
    return null;
  }
  return mapSchoolTerm(terms[0]);
}

export async function getAllSchools(): Promise<SchoolConfig[]> {
  const terms = await drupal.getResourceCollection<SchoolTerm[]>(
    "taxonomy_term--schools",
    {
      params: {
        include: "field_logo",
        sort: "name",
      },
    }
  );
  return terms.map(mapSchoolTerm);
}

export interface IdentifierParent {
  name: string;
  url: string;
  logo: string;
  alt: string;
}

export interface IdentifierLink {
  label: string;
  href: string;
}

export interface IdentifierSettings {
  enabled: boolean;
  domain: string;
  parents: IdentifierParent[];
  links: IdentifierLink[];
  usagovEnabled: boolean;
}

export async function getIdentifierSettings(): Promise<IdentifierSettings | null> {
  try {
    const res = await fetch(`${drupalBaseUrl}/api/identifier-settings`, {
      cache: "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()) as IdentifierSettings;
  } catch {
    return null;
  }
}

export async function getSchoolMenu(
  subdomain: string
): Promise<DrupalMenuItem[]> {
  const safe = subdomain.toLowerCase().replace(/[^a-z0-9_]/g, "_");
  try {
    const { tree } = await drupal.getMenu(`main-${safe}`);
    return (tree ?? []).filter((item) => item.enabled !== false);
  } catch {
    return [];
  }
}
