import { NextDrupal } from "next-drupal";

export const drupalBaseUrl =
  process.env.NEXT_PUBLIC_DRUPAL_BASE_URL ??
  (process.env.NODE_ENV === "production"
    ? "https://cms.bieschool.website"
    : "http://schoolnext.test");

export const drupal = new NextDrupal(drupalBaseUrl);
