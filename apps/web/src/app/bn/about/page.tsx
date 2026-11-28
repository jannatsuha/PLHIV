import { AboutPageView } from "@/components/PageViews";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata(
  "bn",
  "/about",
  "আমাদের সম্পর্কে",
  "About Us",
  "HIV Care BD-এর লক্ষ্য, গোপনীয়তা নীতি, তথ্য যাচাই ও অংশীদারিত্ব নীতিমালা।",
  "HIV Care BD mission, privacy-first principles, editorial governance, and verification policy.",
);

export default function AboutPage() {
  return <AboutPageView lang="bn" />;
}
