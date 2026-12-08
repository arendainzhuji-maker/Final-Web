"use client";

import { useEffect, useRef, useState } from "react";

export function ProcessTimeline({
  steps,
}: {
  steps: { title: string; body: string; tone: string }[];
}) {
  const ref = useRef<HTMLOListElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setProgress(1);
      return;
    }
    const update = () => {
      const box = node.getBoundingClientRect();
      const start = window.innerHeight * 0.85;
      const distance = box.height + window.innerHeight * 0.35;
      setProgress(Math.min(1, Math.max(0, (start - box.top) / distance)));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <ol ref={ref} className="relative grid gap-8 md:grid-cols-4">
      <div className="timeline-line left-4 top-3 h-[calc(100%-1.5rem)] w-px md:left-0 md:right-0 md:top-6 md:h-px md:w-full" aria-hidden="true">
        <span style={{ transform: `scaleX(${progress}) scaleY(${progress})`, transformOrigin: "left top" }} />
      </div>
      {steps.map((step, index) => (
        <li key={step.title} className="watch relative pl-10 md:pl-0 md:pt-12">
          <span className="absolute left-2 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#255b39] text-[10px] font-semibold text-white md:left-0 md:top-3.5">
            {index + 1}
          </span>
          <div className={`h-16 rounded-2xl ${step.tone}`} aria-hidden="true" />
          <h3 className="mt-4 font-serif text-2xl text-navy">{step.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted">{step.body}</p>
        </li>
      ))}
    </ol>
  );
}
