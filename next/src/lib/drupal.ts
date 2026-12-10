import { NextDrupal } from "next-drupal";

export const drupalBaseUrl =
  process.env.NEXT_PUBLIC_DRUPAL_BASE_URL ?? "http://127.0.0.1:8888";

export const drupal = new NextDrupal(drupalBaseUrl);
