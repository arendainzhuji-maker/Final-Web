"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect } from "react";

function syncHomeFold() {
  const root = document.documentElement;
  if (!document.querySelector(".home-page")) {
    root.style.removeProperty("--fold-vh");
    return;
  }
  const visual = window.visualViewport?.height ?? 0;
  const h = Math.ceil(Math.max(window.innerHeight, visual));
  root.style.setProperty("--fold-vh", `${h}px`);
}

function revealAll(nodes: Element[]) {
  for (const node of nodes) {
    node.classList.add("shown");
    node.classList.remove("reveal-pending");
  }
}

export function Motion() {
  const pathname = usePathname();

  useLayoutEffect(() => {
    document.documentElement.classList.add("motion-ready");
    syncHomeFold();
    window.addEventListener("resize", syncHomeFold);
    window.visualViewport?.addEventListener("resize", syncHomeFold);
    window.visualViewport?.addEventListener("scroll", syncHomeFold);
    return () => {
      window.removeEventListener("resize", syncHomeFold);
      window.visualViewport?.removeEventListener("resize", syncHomeFold);
      window.visualViewport?.removeEventListener("scroll", syncHomeFold);
      document.documentElement.style.removeProperty("--fold-vh");
    };
  }, [pathname]);

  useLayoutEffect(() => {
    const root = document.getElementById("content");
    if (!root) return;

    const watches = Array.from(root.querySelectorAll(".watch, .media-reveal"));
    const headings = Array.from(root.querySelectorAll("h2")).filter((node) => !node.classList.contains("hero-line"));
    headings.forEach((node) => node.classList.add("reveal-pending"));
    const targets = [...watches, ...headings];

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      revealAll(targets);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("shown", "text-in");
          entry.target.classList.remove("reveal-pending");
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.14, rootMargin: "0px 0px -8% 0px" },
    );

    for (const node of targets) {
      const box = node.getBoundingClientRect();
      const inView = box.top < window.innerHeight * 0.92 && box.bottom > 0;
      if (inView) {
        node.classList.add("shown");
        node.classList.remove("reveal-pending");
      } else {
        observer.observe(node);
      }
    }

    return () => {
      observer.disconnect();
      headings.forEach((node) => node.classList.remove("reveal-pending"));
    };
  }, [pathname]);

  return null;
}
