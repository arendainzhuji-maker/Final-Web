const items = [
  {
    q: "How much does a direct mail campaign cost?",
    a: "It depends on the quantity, the piece, and the area. Share those details and we will reply with a quote. Delivery dates and final pricing are confirmed with that quote.",
  },
  {
    q: "How many households can I target?",
    a: "As many postal routes or walking streets as the campaign calls for. A single neighbourhood is a common starting point. We will tell you what that area covers before you commit.",
  },
  {
    q: "Can you help me choose which neighbourhoods to reach?",
    a: "Yes. Tell us where your customers live or where you want to grow, and we will help you select neighbourhoods and household counts that fit your goals and budget.",
  },
  {
    q: "Can you handle the design and printing for me?",
    a: "Yes. Design, print, and delivery can be one campaign, or you can bring finished artwork and ask us to print and deliver it.",
  },
  {
    q: "Can I supply my own artwork?",
    a: "Absolutely. Send print-ready files and we will prepare them for production. If something needs adjusting for postal or door-to-door specs, we will flag it before printing.",
  },
  {
    q: "What delivery methods are available?",
    a: "Campaigns can use Canada Post Neighbourhood Mail or coordinated door-to-door distribution where that is permitted. We will recommend the option that fits your piece, neighbourhoods, and timing — without implying an official Canada Post partnership.",
  },
  {
    q: "Can I track my campaign?",
    a: "Where applicable, door-to-door routes can include GPS route tracking, and pieces can include trackable QR codes so you can see visits from the campaign. Tracking options depend on the distribution method and design you choose.",
  },
  {
    q: "How far in advance should I book my campaign?",
    a: "Earlier is easier, especially when a date matters. Tell us the week you have in mind and we will say whether that timing can be met.",
  },
];

export function DirectMailFaq() {
  return (
    <div className="divide-y divide-[#d7e4db] overflow-hidden rounded-3xl border border-[#d7e4db] bg-white">
      {items.map((item) => (
        <details key={item.q} className="group px-5 py-4">
          <summary className="dm-faq-summary flex cursor-pointer list-none items-start justify-between gap-4 text-base font-medium text-navy">
            <span>{item.q}</span>
            <span className="dm-faq-indicator mt-0.5 shrink-0" aria-hidden="true" />
          </summary>
          <div className="faq-panel">
            <div>
              <p className="max-w-2xl pb-1 pt-3 text-sm leading-relaxed text-muted">{item.a}</p>
            </div>
          </div>
        </details>
      ))}
    </div>
  );
}
