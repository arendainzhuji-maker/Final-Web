"use client";

import { communityFaqItems } from "@/lib/community-faq";

export function CommunityFaq() {
  return (
    <section className="shell px-4 py-16 md:py-20">
      <h2 className="font-serif text-3xl leading-tight text-[#202820] md:text-5xl">Questions local businesses ask.</h2>
      <div className="mt-8 divide-y divide-[#ddd2bc] border-y border-[#ddd2bc]">
        {communityFaqItems.map((item) => (
          <details key={item.q} className="group py-1">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-left text-base font-semibold text-[#202820]">
              {item.q}
              <span className="text-[#255b39] transition group-open:rotate-45" aria-hidden="true">
                +
              </span>
            </summary>
            <div className="faq-panel">
              <div>
                <p className="pb-4 text-sm leading-relaxed text-[#202820]/75 md:text-base">{item.a}</p>
              </div>
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
