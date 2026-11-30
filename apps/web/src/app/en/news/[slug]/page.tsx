import { NewsDetailView } from "@/components/PageViews";

export const dynamic = "force-dynamic";

export default async function EnNewsSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <NewsDetailView lang="en" slug={slug} />;
}
