import { NextResponse } from "next/server";
import { z } from "zod";
import { removeDnsRecord, updateDnsRecord } from "@/lib/queries";
import { dnsRecordInput } from "@/lib/schemas";

const paramsSchema = z.object({ id: z.string().regex(/^[a-f\d]{24}$/i) });

type RouteContext = { params: Promise<{ id: string }> };

export async function PUT(request: Request, context: RouteContext) {
  const { id } = await context.params;
  if (!paramsSchema.safeParse({ id }).success) {
    return NextResponse.json({ error: "Invalid record id." }, { status: 400 });
  }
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
    const record = await updateDnsRecord(id, parsed.data);
    if (!record) return NextResponse.json({ error: "Record not found." }, { status: 404 });
    return NextResponse.json(record);
  } catch {
    return NextResponse.json({ error: "Could not update this DNS record." }, { status: 503 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  if (!paramsSchema.safeParse({ id }).success) {
    return NextResponse.json({ error: "Invalid record id." }, { status: 400 });
  }
  try {
    const record = await removeDnsRecord(id);
    if (!record) return NextResponse.json({ error: "Record not found." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Could not delete this DNS record." }, { status: 503 });
  }
}
