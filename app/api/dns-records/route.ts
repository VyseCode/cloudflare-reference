import { NextResponse } from "next/server";
import { z } from "zod";
import { connectToDatabase } from "@/lib/db";
import { createDnsRecord, listDnsRecords } from "@/lib/queries";
import Domain from "@/models/Domain";
import { dnsRecordInput } from "@/lib/schemas";

const domainQuery = z.string().regex(/^[a-f\d]{24}$/i).optional();

export async function GET(request: Request) {
  const domainId = new URL(request.url).searchParams.get("domainId") ?? undefined;
  const parsed = domainQuery.safeParse(domainId);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid domain filter." }, { status: 400 });
  }
  try {
    return NextResponse.json(await listDnsRecords(parsed.data));
  } catch {
    return NextResponse.json(
      { error: "Could not load DNS records. Check that the local database is running." },
      { status: 503 },
    );
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }
  const parsed = dnsRecordInput.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid DNS record." },
      { status: 400 },
    );
  }
  try {
    await connectToDatabase();
    if (!(await Domain.exists({ _id: parsed.data.domainId }))) {
      return NextResponse.json({ error: "The selected site was not found." }, { status: 404 });
    }
    const record = await createDnsRecord(parsed.data);
    return NextResponse.json(record, { status: 201 });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === 11000) {
      return NextResponse.json(
        { error: "A record with this name and type already exists for the site." },
        { status: 409 },
      );
    }
    return NextResponse.json({ error: "Could not save this DNS record." }, { status: 503 });
  }
}
