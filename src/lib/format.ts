export function formatDate(value: string | null | undefined) {
  if (!value) return "";
  const date = new Date(value.length === 10 ? `${value}T12:00:00` : value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "America/Edmonton",
  }).format(date);
}

export function formatWhen(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "America/Edmonton",
  }).format(date);
}

export function edmontonInstant(day: string, end = false) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
  const clock = end ? "23:59:59.999" : "00:00:00.000";
  const utcGuess = Date.parse(`${day}T${clock}Z`);
  if (Number.isNaN(utcGuess)) return null;
  const offset = edmontonOffsetMinutes(new Date(utcGuess));
  return new Date(utcGuess - offset * 60_000).toISOString();
}

function edmontonOffsetMinutes(date: Date) {
  const part =
    new Intl.DateTimeFormat("en-US", { timeZone: "America/Edmonton", timeZoneName: "shortOffset" })
      .formatToParts(date)
      .find((item) => item.type === "timeZoneName")?.value || "GMT-7";
  const match = part.match(/GMT([+-])(\d{1,2})(?::(\d{2}))?/);
  if (!match) return -420;
  const sign = match[1] === "-" ? -1 : 1;
  return sign * (Number(match[2]) * 60 + Number(match[3] || 0));
}

export function formatMonth(value: string | null | undefined) {
  if (!value) return "";
  const date = new Date(value.length === 10 ? `${value}T12:00:00` : value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "America/Edmonton" }).format(date);
}

/** e.g. February–March 2027 */
export function formatMonthRange(start: string | null | undefined, end: string | null | undefined) {
  if (!start && !end) return "";
  if (!end || !start) return formatMonth(start || end);
  const startDate = new Date(start.length === 10 ? `${start}T12:00:00` : start);
  const endDate = new Date(end.length === 10 ? `${end}T12:00:00` : end);
  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) return formatMonth(start);
  const monthFmt = new Intl.DateTimeFormat("en-US", { month: "long", timeZone: "America/Edmonton" });
  const yearFmt = new Intl.DateTimeFormat("en-US", { year: "numeric", timeZone: "America/Edmonton" });
  const startMonth = monthFmt.format(startDate);
  const endMonth = monthFmt.format(endDate);
  const startYear = yearFmt.format(startDate);
  const endYear = yearFmt.format(endDate);
  if (startYear === endYear) {
    if (startMonth === endMonth) return `${startMonth} ${startYear}`;
    return `${startMonth}–${endMonth} ${startYear}`;
  }
  return `${startMonth} ${startYear} – ${endMonth} ${endYear}`;
}

export function editionIsCurrent(status: string, endsOn: string | null, today = todayInEdmonton()) {
  return status === "published" && (!endsOn || endsOn >= today);
}

export function todayInEdmonton() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Edmonton",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function campaignStatusLabel(status: string) {
  if (status === "published") return "Active";
  if (status === "archived") return "Archived";
  return "Draft";
}

export function percent(clicks: number, visits: number) {
  if (visits <= 0) return "—";
  return `${Math.round((clicks / visits) * 100)}%`;
}
