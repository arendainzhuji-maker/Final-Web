"use client";

import { useEffect, useRef, useState } from "react";
import { TrackedLink } from "@/components/TrackedLink";

const steps = [
  {
    title: "Check Availability in Your Area",
    body: "Reach out to learn about upcoming Local Business Awareness Projects in your city and check availability for your industry.",
  },
  {
    title: "Be Part of Something Local",
    body: "Join other local businesses in a shared community postcard campaign. With one business per industry, you'll have your own exclusive space within the project.",
  },
  {
    title: "Leave the Rest to Us",
    body: "From professionally designing your advertisement to printing and targeted neighbourhood delivery, we take care of the entire process.",
  },
  {
    title: "Connect With Your Community",
    body: "Get discovered by local households through our shared postcards and continue building awareness through our online local business and offers platform.",
  },
];

export function CommunityTimeline() {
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
      const start = window.innerHeight * 0.82;
      const distance = box.height + window.innerHeight * 0.28;
      setProgress(Math.min(1, Math.max(0, (start - box.top) / distance)));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <section className="shell px-4 py-16 md:py-20">
      <h2 className="max-w-3xl font-serif text-3xl leading-tight text-[#202820] md:text-5xl">Let&apos;s Grow Your Community, Together.</h2>
      <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#202820]/70">
        Getting your business involved is simple. We take care of everything from design to delivery.
      </p>
      <ol ref={ref} className="cp-timeline relative mt-10 space-y-8">
        <div className="cp-timeline-track" aria-hidden="true">
          <span style={{ transform: `scaleY(${progress})` }} />
        </div>
        {steps.map((step, index) => (
          <li key={step.title} className="watch relative flex gap-4 pl-2 md:gap-5">
            <span className="cp-step">{String(index + 1).padStart(2, "0")}</span>
            <div>
              <h3 className="text-lg font-semibold text-[#202820] md:text-xl">{step.title}</h3>
              <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[#202820]/70 md:text-base">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
      <TrackedLink
        href="/quote?service=Local%20business%20awareness%20project"
        event="quote_click"
        label="check-availability-city"
        className="btn mt-10"
      >
        Check Availability in Your City →
      </TrackedLink>
    </section>
  );
}
