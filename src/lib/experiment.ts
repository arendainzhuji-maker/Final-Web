export function headlineVariant(visitor: string, campaignId: string, alternate: string | null) {
  if (!alternate?.trim() || !visitor) return "a" as const;
  let hash = 0;
  const value = `${visitor}:${campaignId}`;
  for (let index = 0; index < value.length; index += 1) {
    hash = (Math.imul(hash, 31) + value.charCodeAt(index)) >>> 0;
  }
  return hash % 2 === 0 ? ("a" as const) : ("b" as const);
}
