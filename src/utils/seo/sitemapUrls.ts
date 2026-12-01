// src/utils/seo/sitemapUrls.ts
import { LANGUAGES } from "../../i18n/config.i18n";

const BASE_URL = "https://parcheleon.com";
const langs = Object.keys(LANGUAGES);

const getCorePageUrls = (): string[] => {
  const routes = ["", "how-it-works", "where-to-buy"];
  return langs.flatMap((lang) =>
    routes.map((route) =>
      route ? `${BASE_URL}/${lang}/${route}` : `${BASE_URL}/${lang}/`
    )
  );
};

export const getAllSitemapUrls = (): string[] => {
  return [...getCorePageUrls()];
};
