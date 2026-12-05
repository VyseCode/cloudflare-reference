import { z } from "zod";

export const domainInput = z.object({
  name: z
    .string()
    .trim()
    .toLowerCase()
    .min(3)
    .max(253)
    .regex(/^(?=.{1,253}$)([a-z\d](?:[a-z\d-]*[a-z\d])?\.)+[a-z]{2,}$/i, "Enter a valid domain name"),
});

export const dnsRecordInput = z.object({
  domainId: z.string().regex(/^[a-f\d]{24}$/i, "Choose a valid domain"),
  name: z.string().trim().min(1).max(253),
  type: z.enum(["A", "AAAA", "CNAME", "MX", "TXT", "NS", "SRV"]),
  content: z.string().trim().min(1).max(2048),
  ttl: z.coerce.number().int().refine((value) => [60, 300, 1800, 3600, 7200].includes(value)),
  proxied: z.boolean(),
  priority: z.coerce.number().int().min(0).optional(),
});

export const securityRuleInput = z.object({
  name: z.string().trim().min(2).max(80),
  expression: z.string().trim().min(3).max(500),
  action: z.enum(["Block", "Managed Challenge", "JS Challenge", "Skip"]),
  enabled: z.boolean().default(true),
});

export const rulePatchInput = z.object({
  enabled: z.boolean().optional(),
  name: z.string().trim().min(2).max(80).optional(),
  expression: z.string().trim().min(3).max(500).optional(),
  action: z.enum(["Block", "Managed Challenge", "JS Challenge", "Skip"]).optional(),
});
