export function resolveAssistantEndpoint(baseUrl?: string): string {
  const base = (baseUrl ?? "").trim().replace(/\/+$/, "");
  if (!base) return "/api/chat";
  if (base.endsWith("/api/chat")) return base;
  return `${base}/api/chat`;
}
