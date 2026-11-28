import { HomePageView } from "@/components/PageViews";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = buildMetadata(
  "en",
  "/",
  "তথ্য, যাচাইকৃত সেবা ও গোপনীয় সহায়তা",
  "Information, Verified Services & Confidential Support",
  "বাংলাদেশে এইচআইভি বিষয়ক নির্ভরযোগ্য তথ্য, যাচাইকৃত সেবা ডিরেক্টরি এবং গোপনীয় মানব সহায়তা প্ল্যাটফর্ম।",
  "A privacy-first, bilingual HIV information, verified service directory, and confidential human support platform for Bangladesh.",
);

export default function EnglishHomePage() {
  return <HomePageView lang="en" />;
}
