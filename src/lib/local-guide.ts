/**
 * Public resident guide gate.
 *
 * While coming soon, /local shows curated community cards (not deep directories).
 * Individual /local/* routes stay gated. Campaign records, admin editing, and
 * ?preview=1 (admin/dev) keep working.
 *
 * To reopen the public guide later, set LOCAL_GUIDE_LIVE=1 in the environment
 * (or remove this gate).
 */
export function isLocalGuideComingSoon() {
  return process.env.LOCAL_GUIDE_LIVE !== "1";
}

/** Admin/dev preview bypass so work can continue while the public guide is gated. */
export function canPreviewLocalGuide(preview: string | undefined, session: unknown) {
  return preview === "1" && (process.env.NODE_ENV === "development" || Boolean(session));
}
