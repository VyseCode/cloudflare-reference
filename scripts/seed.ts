import mongoose from "mongoose";
import { connectToDatabase } from "../lib/db";
import Domain from "../models/Domain";
import DnsRecord from "../models/DnsRecord";
import SecurityRule from "../models/SecurityRule";

const sites = [
  { name: "acme-store.example", plan: "Pro", requestsToday: 182_430, threatsBlocked: 248 },
  { name: "bright-press.example", plan: "Free", requestsToday: 36_812, threatsBlocked: 39 },
  { name: "aurora-studio.example", plan: "Free", requestsToday: 9_604, threatsBlocked: 12 },
] as const;

async function seed() {
  await connectToDatabase();
  const domains = new Map<string, string>();

  for (const site of sites) {
    const domain = await Domain.findOneAndUpdate(
      { name: site.name },
      {
        $setOnInsert: {
          ...site,
          status: "active",
        },
      },
      { upsert: true, returnDocument: "after" },
    ).lean();
    domains.set(site.name, String(domain._id));
  }

  const storeId = domains.get("acme-store.example")!;
  const pressId = domains.get("bright-press.example")!;
  const records = [
    { domainId: storeId, name: "acme-store.example", type: "A", content: "192.0.2.42", ttl: 300, proxied: true },
    { domainId: storeId, name: "www", type: "CNAME", content: "acme-store.example", ttl: 300, proxied: true },
    { domainId: storeId, name: "mail", type: "MX", content: "mx1.mail.example", ttl: 3600, proxied: false, priority: 10 },
    { domainId: storeId, name: "acme-store.example", type: "TXT", content: "v=spf1 include:mail.example ~all", ttl: 3600, proxied: false },
    { domainId: pressId, name: "bright-press.example", type: "A", content: "198.51.100.18", ttl: 300, proxied: true },
    { domainId: pressId, name: "www", type: "CNAME", content: "bright-press.example", ttl: 300, proxied: true },
  ];

  for (const record of records) {
    await DnsRecord.updateOne(
      { domainId: record.domainId, name: record.name, type: record.type },
      { $setOnInsert: record },
      { upsert: true },
    );
  }

  const rules = [
    {
      name: "Block known threat actors",
      expression: "(ip.src in $threat_intel)",
      action: "Block",
      matches: 124,
    },
    {
      name: "Challenge traffic from high-risk regions",
      expression: '(ip.geoip.country in {"KP" "IR"})',
      action: "Managed Challenge",
      matches: 87,
    },
    {
      name: "Protect the admin area",
      expression: '(http.request.uri.path contains "/admin")',
      action: "JS Challenge",
      matches: 37,
    },
  ] as const;

  for (const rule of rules) {
    await SecurityRule.updateOne(
      { name: rule.name },
      { $setOnInsert: { ...rule, enabled: true, domainId: storeId } },
      { upsert: true },
    );
  }
}

seed()
  .then(async () => {
    console.log("Cloudflare reference sample data is ready.");
    await mongoose.disconnect();
  })
  .catch(async (error: unknown) => {
    console.error("Could not seed sample data:", error);
    await mongoose.disconnect();
    process.exitCode = 1;
  });
