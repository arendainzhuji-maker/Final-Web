const steps = [
  {
    n: "01",
    title: "Find Your Audience",
    body: "We help you select the neighbourhoods and households you want to reach.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <path d="M12 21s7-5.4 7-11a7 7 0 1 0-14 0c0 5.6 7 11 7 11Z" />
        <circle cx="12" cy="10" r="2.4" />
      </svg>
    ),
  },
  {
    n: "02",
    title: "Bring Your Brand to Life",
    body: "We design your marketing materials or prepare your existing artwork.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3Z" />
        <path d="m13.5 6.5 3 3" />
      </svg>
    ),
  },
  {
    n: "03",
    title: "Print With Confidence",
    body: "We coordinate professional printing, quantities and preparation.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <path d="M7 8V4h10v4" />
        <rect x="4" y="8" width="16" height="9" rx="1.5" />
        <path d="M7 17h10v3H7v-3Z" />
        <circle cx="17" cy="12.5" r="0.9" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    n: "04",
    title: "Reach Local Households",
    body: "We coordinate delivery through the distribution method that fits your campaign.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <rect x="3.5" y="6.5" width="17" height="11" rx="1.5" />
        <path d="m4 8 8 5.5L20 8" />
      </svg>
    ),
  },
];

export function CampaignSteps() {
  return (
    <ol className="dm-steps mt-10 grid gap-8 sm:grid-cols-2">
      {steps.map((step) => (
        <li key={step.n} className="dm-step watch relative flex gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#dfe7da] text-[#255b39]">
            <span className="h-6 w-6">{step.icon}</span>
          </span>
          <div className="min-w-0 flex-1 pr-10">
            <p className="absolute right-0 top-0 font-serif text-sm tracking-[0.14em] text-[#255b39]/35">{step.n}</p>
            <h3 className="font-serif text-2xl text-[#255b39]">{step.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{step.body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
