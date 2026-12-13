/**
 * Temporary public-directory visibility rule.
 * Hide this advertiser only from homeowner-facing routes, preserving all
 * campaign records, admin previews and future reinstatement options.
 */
export function isTemporarilyHiddenAdvertiser(name: string): boolean {
  return /^crack[\s-]*buster\s+concrete\b/i.test(name.trim());
}

/** Surface Society artwork and project gallery use their own verified materials. */
export function isSurfaceSociety(name: string): boolean {
  return /^surface\s+society\b/i.test(name.trim());
}
