import type { Metadata } from "next";
import { type Lang, SITE_URL } from "./portal-data";

export const SHARE_IMAGE = {
  url: "/images/hiv/og-image.png",
  width: 1200,
  height: 630,
  alt: "HIV Care BD",
};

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
  const title = lang === "bn" ? `${titleBn} | HIV Care BD` : `${titleEn} | HIV Care BD`;
  const description = lang === "bn" ? descBn : descEn;
  return {
    title,
    description,
    openGraph: {
      type: "website",
      siteName: "HIV Care BD",
      locale: lang === "bn" ? "bn_BD" : "en_US",
      url: lang === "bn" ? bnUrl : enUrl,
      title,
      description,
      images: [SHARE_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [SHARE_IMAGE.url],
    },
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
