import type { Metadata } from "next";
import { SITE_URL } from "@/lib/portal-data";
import { SHARE_IMAGE } from "@/lib/seo";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "HIV Care BD | Information, Verified Services & Support",
  description:
    "A privacy-first, bilingual HIV information, verified service directory, and confidential human support platform for Bangladesh.",
  openGraph: { type: "website", siteName: "HIV Care BD", images: [SHARE_IMAGE] },
  twitter: { card: "summary_large_image", images: [SHARE_IMAGE.url] },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
