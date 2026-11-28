import { RightsPageView } from "@/components/PageViews";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = buildMetadata(
  "en",
  "/rights",
  "অধিকার ও আইনি সুরক্ষা",
  "Rights & Legal Protection",
  "বাংলাদেশে গোপনীয়তা, বৈষম্য প্রতিরোধ এবং আইনি সহায়তার নির্ভরযোগ্য উৎস।",
  "Trusted legal-aid contacts and rights resources for Bangladesh.",
);

export default function EnglishRightsPage() {
  return <RightsPageView lang="en" />;
}
