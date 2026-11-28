import { FaqPageView } from "@/components/PageViews";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = buildMetadata(
  "en",
  "/faq",
  "সাধারণ প্রশ্নোত্তর (FAQ)",
  "Frequently Asked Questions",
  "গোপনীয়তা, বেনামি ব্যবহার, তথ্য যাচাই ও জরুরি নির্দেশনা সম্পর্কে সাধারণ প্রশ্নোত্তর।",
  "Frequently asked questions about privacy, anonymous browsing, verification, and emergency guidance.",
);

export default function EnglishFaqPage() {
  return <FaqPageView lang="en" />;
}
