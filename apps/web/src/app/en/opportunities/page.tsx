import { OpportunitiesPageView } from "@/components/PageViews";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = buildMetadata(
  "en",
  "/opportunities",
  "দক্ষতা, প্রশিক্ষণ ও কর্মসংস্থান",
  "Skills, Training & Employment",
  "যাচাইকৃত প্রশিক্ষণ, বৃত্তি, ইন্টার্নশিপ ও চাকরির সুযোগ—সাপোর্ট ইতিহাস থেকে সম্পূর্ণ আলাদা।",
  "Verified training, scholarships, internships, and job opportunities isolated from support records.",
);

export default function EnglishOpportunitiesPage() {
  return <OpportunitiesPageView lang="en" />;
}
