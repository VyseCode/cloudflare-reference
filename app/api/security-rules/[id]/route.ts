import { NextResponse } from "next/server";
import { z } from "zod";
import { updateSecurityRule } from "@/lib/queries";
import { rulePatchInput } from "@/lib/schemas";

const paramsSchema = z.object({ id: z.string().regex(/^[a-f\d]{24}$/i) });
type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const { id } = await context.params;
  if (!paramsSchema.safeParse({ id }).success) {
    return NextResponse.json({ error: "Invalid rule id." }, { status: 400 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }
  const parsed = rulePatchInput.safeParse(body);
  if (!parsed.success || Object.keys(parsed.data ?? {}).length === 0) {
    return NextResponse.json(
      { error: parsed.success ? "Choose at least one field to update." : parsed.error.issues[0]?.message },
      { status: 400 },
    );
  }
  try {
    const rule = await updateSecurityRule(id, parsed.data);
    if (!rule) return NextResponse.json({ error: "Rule not found." }, { status: 404 });
    return NextResponse.json(rule);
  } catch {
    return NextResponse.json({ error: "Could not update this security rule." }, { status: 503 });
  }
}
