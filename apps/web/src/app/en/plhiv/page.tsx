import { PlhivPageView } from "@/components/PageViews";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = buildMetadata(
  "en",
  "/plhiv",
  "PLHIV কেন্দ্র ও বৈশ্বিক সংস্থা (UNAIDS, UNICEF)",
  "PLHIV Centres (BD), UNAIDS, UNICEF & Global HIV",
  "বাংলাদেশের সরকারি ART ও PLHIV কমিউনিটি কেন্দ্রগুলোর সংক্ষিপ্ত বিবরণ এবং UNAIDS, UNICEF, WHO ও বৈশ্বিক HIV/AIDS তথ্য।",
  "Short briefs for all Bangladesh government ART and PLHIV community centres alongside UNAIDS, UNICEF, WHO descriptions and global HIV/AIDS overview.",
);

export default async function EnPlhivPage() {
  return <PlhivPageView lang="en" />;
}
