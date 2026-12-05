import { DnsClient } from "@/components/DnsClient";

export default async function DnsPage({
  searchParams,
}: {
  searchParams: Promise<{ domainId?: string }>;
}) {
  const { domainId } = await searchParams;
  return <DnsClient initialDomainId={domainId} />;
}
