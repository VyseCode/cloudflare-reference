import { NextResponse } from "next/server";
import { createDomain, listDomains } from "@/lib/queries";
import { domainInput } from "@/lib/schemas";

export async function GET() {
  try {
    const domains = await listDomains();
    return NextResponse.json(domains);
  } catch {
    return NextResponse.json(
      { error: "Could not load sites. Check that the local database is running." },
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
  const parsed = domainInput.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid domain." },
      { status: 400 },
    );
  }
  try {
    const domain = await createDomain(parsed.data.name);
    return NextResponse.json(domain, { status: 201 });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === 11000) {
      return NextResponse.json({ error: "That domain is already in this account." }, { status: 409 });
    }
    return NextResponse.json({ error: "Could not add this domain." }, { status: 503 });
  }
}
