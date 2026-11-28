import { KnowledgePageView } from "@/components/PageViews";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = buildMetadata(
  "en",
  "/knowledge",
  "জ্ঞানকেন্দ্র",
  "Knowledge Centre",
  "বাংলা ও ইংরেজিতে এইচআইভি, ART, পরীক্ষা ও অধিকার বিষয়ে উৎসসহ নির্ভরযোগ্য তথ্য।",
  "Source-labelled HIV, ART, testing, and rights information in Bangla and English.",
);

export default function EnglishKnowledgePage() {
  return <KnowledgePageView lang="en" />;
}
