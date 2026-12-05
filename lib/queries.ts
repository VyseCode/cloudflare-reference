import { connectToDatabase } from "@/lib/db";
import Domain from "@/models/Domain";
import DnsRecord from "@/models/DnsRecord";
import SecurityRule from "@/models/SecurityRule";

export async function listDomains() {
  await connectToDatabase();
  return Domain.find().sort({ name: 1 }).lean();
}

export async function createDomain(name: string) {
  await connectToDatabase();
  return Domain.create({ name, status: "pending", plan: "Free" });
}

export async function listDnsRecords(domainId?: string) {
  await connectToDatabase();
  const filter = domainId ? { domainId } : {};
  return DnsRecord.find(filter).populate("domainId", "name").sort({ type: 1, name: 1 }).lean();
}

export async function createDnsRecord(input: {
  domainId: string;
  name: string;
  type: string;
  content: string;
  ttl: number;
  proxied: boolean;
  priority?: number;
}) {
  await connectToDatabase();
  return DnsRecord.create(input);
}

export async function updateDnsRecord(id: string, input: Record<string, unknown>) {
  await connectToDatabase();
  return DnsRecord.findByIdAndUpdate(id, input, {
    returnDocument: "after",
    runValidators: true,
  }).lean();
}

export async function removeDnsRecord(id: string) {
  await connectToDatabase();
  return DnsRecord.findByIdAndDelete(id).lean();
}

export async function listSecurityRules() {
  await connectToDatabase();
  return SecurityRule.find().sort({ createdAt: -1 }).lean();
}

export async function createSecurityRule(input: {
  name: string;
  expression: string;
  action: string;
  enabled: boolean;
}) {
  await connectToDatabase();
  return SecurityRule.create(input);
}

export async function updateSecurityRule(id: string, input: Record<string, unknown>) {
  await connectToDatabase();
  return SecurityRule.findByIdAndUpdate(id, input, {
    returnDocument: "after",
    runValidators: true,
  }).lean();
}
