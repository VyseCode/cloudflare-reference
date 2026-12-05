export type Site = {
  _id: string;
  name: string;
  status: "active" | "pending";
  plan: string;
  requestsToday: number;
  threatsBlocked: number;
  createdAt: string;
};

export type DnsRecord = {
  _id: string;
  domainId: string | { _id: string; name: string };
  name: string;
  type: "A" | "AAAA" | "CNAME" | "MX" | "TXT" | "NS" | "SRV";
  content: string;
  ttl: number;
  proxied: boolean;
  priority?: number;
};

export type SecurityRule = {
  _id: string;
  name: string;
  expression: string;
  action: "Block" | "Managed Challenge" | "JS Challenge" | "Skip";
  enabled: boolean;
  matches: number;
};

export async function readApiError(response: Response) {
  try {
    const body = (await response.json()) as { error?: string };
    return body.error ?? `Request failed (${response.status})`;
  } catch {
    return `Request failed (${response.status})`;
  }
}
