import type { Metadata } from "next";
import { KnowledgeDetailView } from "@/components/PageViews";
import { fetchApiServer, type PublicEntry } from "@/lib/portal-data";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const entry = await fetchApiServer<PublicEntry>(
    `/entries/${encodeURIComponent(slug)}`,
  );
  if (!entry) {
    return buildMetadata("en", `/knowledge/${slug}`, "তথ্য পাওয়া যায়নি", "Not Found", "", "");
  }
  return buildMetadata(
    "en",
    `/knowledge/${entry.slug || entry.id}`,
    entry.bn,
    entry.en,
    entry.summaryBn || entry.bodyBn.slice(0, 150),
    entry.summaryEn || entry.bodyEn.slice(0, 150),
  );
}

export default async function EnglishKnowledgeDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <KnowledgeDetailView lang="en" slug={slug} />;
}
