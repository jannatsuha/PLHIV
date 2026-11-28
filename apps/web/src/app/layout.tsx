import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HIV Care BD | Information, Verified Services & Support",
  description:
    "A privacy-first, bilingual HIV information, verified service directory, and confidential human support platform for Bangladesh.",
  icons: { icon: "/images/hiv/world-aids-day-red-ribbon.jpeg" },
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
