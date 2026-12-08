const items = [
  {
    q: "Can you handle design and printing together?",
    a: "Yes. Ask for professional graphic design and printing as one project, or send artwork you already have and we will prepare it for press.",
  },
  {
    q: "Can I supply my own artwork?",
    a: "Absolutely. Send print-ready files and we will review them for size, colour, and finish. If something needs adjusting before printing, we will say so.",
  },
  {
    q: "How much does printing cost?",
    a: "Price depends on the product, quantity, paper, finish, and whether design help is needed. Request a quote for the piece you need — we do not publish fixed prices because every job is different.",
  },
  {
    q: "What quantities can you print?",
    a: "From small runs for an event to larger neighbourhood mailings. Tell us the quantity you have in mind, or choose Not Sure Yet and we will suggest a range with the quote.",
  },
  {
    q: "What finishes are available?",
    a: "Matte and gloss finishes are available, along with paper and cardstock suited to the piece. We will confirm the options that fit your product when we quote.",
  },
  {
    q: "How long does a printing job take?",
    a: "Turnaround depends on the product, quantity, artwork readiness, and current schedule. Share a preferred completion date on the quote form and we will confirm what is realistic.",
  },
];

export function PrintingFaq() {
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
