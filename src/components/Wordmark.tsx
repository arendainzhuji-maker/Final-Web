import Link from "next/link";

export function Wordmark({
  href = "/",
  mark = true,
  compact = false,
}: {
  href?: string;
  mark?: boolean;
  compact?: boolean;
}) {
  return (
    <Link href={href} aria-label="Last Stop Mail" className="inline-flex min-h-11 min-w-0 items-center gap-2.5">
      {mark ? <img src="/images/logo-mark.svg" alt="" width={36} height={36} className={compact ? "h-8 w-8 shrink-0" : "h-9 w-9 shrink-0"} /> : null}
      <span className={`truncate font-serif font-semibold tracking-tight text-blue ${compact ? "text-base" : "text-lg sm:text-xl"}`}>
        Last Stop <span className="text-navy">Mail</span>
      </span>
    </Link>
  );
}
