import { NextResponse } from "next/server";
import { createSecurityRule, listSecurityRules } from "@/lib/queries";
import { securityRuleInput } from "@/lib/schemas";

export async function GET() {
  try {
    return NextResponse.json(await listSecurityRules());
  } catch {
    return NextResponse.json(
      { error: "Could not load security rules. Check that the local database is running." },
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
  const parsed = securityRuleInput.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid security rule." },
      { status: 400 },
    );
  }
  try {
    const rule = await createSecurityRule(parsed.data);
    return NextResponse.json(rule, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not create this security rule." }, { status: 503 });
  }
}
