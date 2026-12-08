"use client";

import Link from "next/link";
import { useState } from "react";

export function HeroCta({ editions }: { editions: { name: string; href: string }[] }) {
  const [open, setOpen] = useState(false);

  if (editions.length === 1) {
    return (
      <Link href={editions[0].href} className="btn">
        Explore Local Offers →
      </Link>
    );
  }

  if (editions.length === 0) {
    return (
      <a href="#latest" className="btn">
        Explore Local Offers →
      </a>
    );
  }

  return (
    <div>
      <button type="button" className="btn" aria-expanded={open} aria-controls="edition-choices" onClick={() => setOpen((value) => !value)}>
        Explore Local Offers →
      </button>
      {open ? (
        <ul id="edition-choices" className="mx-auto mt-4 max-w-sm space-y-1 text-left">
          {editions.map((edition) => (
            <li key={edition.href}>
              <Link href={edition.href} className="flex min-h-11 items-center justify-center text-sm font-semibold text-blue">
                {edition.name}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
