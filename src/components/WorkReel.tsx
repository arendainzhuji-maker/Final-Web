"use client";

import { useState } from "react";

export type ReelItem = {
  id: string;
  title: string;
  image: string | null;
  detail: string;
};

export function WorkReel({ items }: { items: ReelItem[] }) {
  const [index, setIndex] = useState(0);
  if (items.length === 0) return null;
  const current = Math.min(index, items.length - 1);
  function setCurrent(next: number) {
    setIndex(Math.min(items.length - 1, Math.max(0, next)));
  }

  return (
    <div>
      <div className="work-reel-frame overflow-hidden rounded-[1.75rem]">
        <div className="work-reel-track flex" style={{ transform: `translateX(-${current * 100}%)` }}>
          {items.map((item) => (
            <article key={item.id} className="w-full shrink-0 bg-white text-[#202820]">
              {item.image ? (
                <img src={item.image} alt={item.title} className="h-64 w-full object-cover sm:h-80" />
              ) : (
                <div className="h-48 bg-[#dfe7da]" />
              )}
              <div className="p-5">
                <h3 className="font-serif text-2xl">{item.title}</h3>
                {item.detail ? <p className="mt-2 text-sm text-[#202820]/70">{item.detail}</p> : null}
              </div>
            </article>
          ))}
        </div>
      </div>
      {items.length > 1 ? (
        <div className="mt-4 flex items-center gap-3">
          <button type="button" className="btn-line disabled:opacity-40" onClick={() => setCurrent(current - 1)} disabled={current === 0}>
            Previous
          </button>
          <button type="button" className="btn-line disabled:opacity-40" onClick={() => setCurrent(current + 1)} disabled={current === items.length - 1}>
            Next
          </button>
          <p className="text-sm opacity-70">
            {current + 1} of {items.length}
          </p>
        </div>
      ) : null}
    </div>
  );
}
