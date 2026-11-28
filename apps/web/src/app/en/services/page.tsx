import { ServicesPageView } from "@/components/PageViews";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = buildMetadata(
  "en",
  "/services",
  "বাংলাদেশ সেবা ডিরেক্টরি",
  "Bangladesh Service Directory",
  "বিভাগ ও জেলা অনুযায়ী বাংলাদেশের যাচাইকৃত ART কেন্দ্র, টেস্টিং সেন্টার, হাসপাতাল ও NGO খুঁজুন।",
  "Find verified ART centres, testing facilities, hospitals, and NGOs in Bangladesh by division and district.",
);

export default function EnglishServicesPage() {
  return <ServicesPageView lang="en" />;
}
