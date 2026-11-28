import { SupportPageView } from "@/components/PageViews";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata(
  "en",
  "/support",
  "ব্যক্তিগত মানব সহায়তা",
  "Private Human Support",
  "নাম বা HIV স্ট্যাটাস ছাড়াই গোপনীয় সহযাত্রী সহায়তা, কাউন্সেলিং, রেফারেল ও আইনি সহায়তার অনুরোধ করুন।",
  "Privately request peer support, counselling, referral, or legal help without disclosing HIV status.",
);

export default async function EnglishSupportPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const sp = await searchParams;
  return <SupportPageView lang="en" defaultCategory={sp.category || "peer"} />;
}
