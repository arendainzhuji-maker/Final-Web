export function allowDemonstration(preview: string | undefined, session: unknown) {
  return preview === "1" && (process.env.NODE_ENV === "development" || Boolean(session));
}
