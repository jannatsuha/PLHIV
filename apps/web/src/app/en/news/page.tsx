import { NewsPageView } from "@/components/PageViews";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = buildMetadata(
  "en",
  "/news",
  "নিউজ পোর্টাল (ব্লগ)",
  "News Portal (Blog)",
  "UNAIDS, UNICEF, WHO এবং বাংলাদেশের জাতীয় স্বাস্থ্য কর্মসূচি ভিত্তিক HIV সংবাদ ও সচেতনতামূলক ব্লগ।",
  "Verified HIV & AIDS news updates, global UNAIDS/UNICEF highlights, and awareness blogs for Bangladesh.",
);

export default async function EnNewsPage() {
  return <NewsPageView lang="en" />;
}
