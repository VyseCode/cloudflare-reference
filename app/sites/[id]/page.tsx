import { SiteOverview } from "@/components/SiteOverview";

export default async function SitePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <SiteOverview id={id} />;
}
