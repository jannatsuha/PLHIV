import type { Metadata } from "next";
import { type Lang, SITE_URL } from "./portal-data";

export function buildMetadata(
  lang: Lang,
  path: string,
  titleBn: string,
  titleEn: string,
  descBn: string,
  descEn: string,
): Metadata {
  const clean = path === "/" ? "" : path.startsWith("/") ? path : `/${path}`;
  const enUrl = `${SITE_URL}${clean || "/"}`;
  const bnUrl = `${SITE_URL}${clean ? `/bn${clean}` : "/bn"}`;
  return {
    title: lang === "bn" ? `${titleBn} | HIV Care BD` : `${titleEn} | HIV Care BD`,
    description: lang === "bn" ? descBn : descEn,
    alternates: {
      canonical: lang === "bn" ? bnUrl : enUrl,
      languages: {
        en: enUrl,
        "bn-BD": bnUrl,
        "x-default": enUrl,
      },
    },
  };
}
