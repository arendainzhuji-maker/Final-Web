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

function reveal(node: Element) {
  node.classList.add("shown", "text-in");
  node.classList.remove("reveal-pending");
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

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const observed = new WeakSet<Element>();
    let io: IntersectionObserver | null = null;
    let frame = 0;

    const collect = () => {
      const watches = Array.from(root.querySelectorAll(".watch, .media-reveal"));
      const headings = Array.from(root.querySelectorAll("h2")).filter((node) => !node.classList.contains("hero-line"));
      for (const node of headings) {
        if (!node.classList.contains("shown")) node.classList.add("reveal-pending");
      }
      return [...watches, ...headings];
    };

    const bind = () => {
      const targets = collect();
      if (reduced) {
        targets.forEach(reveal);
        return;
      }

      if (!io) {
        io = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (!entry.isIntersecting) continue;
              reveal(entry.target);
              io?.unobserve(entry.target);
            }
          },
          { threshold: 0.14, rootMargin: "0px 0px -8% 0px" },
        );
      }

      for (const node of targets) {
        if (node.classList.contains("shown") || observed.has(node)) continue;
        const box = node.getBoundingClientRect();
        const inView = box.top < window.innerHeight * 0.92 && box.bottom > 0;
        if (inView) {
          reveal(node);
          continue;
        }
        observed.add(node);
        io.observe(node);
      }
    };

    const scheduleBind = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(bind);
    };

    bind();
    // Soft navigations often stream RSC HTML after the first layout pass.
    // Re-scan so newly mounted .watch nodes are not left at opacity: 0.
    const mo = new MutationObserver(scheduleBind);
    mo.observe(root, { childList: true, subtree: true });
    const t1 = window.setTimeout(bind, 50);
    const t2 = window.setTimeout(bind, 300);
    // Last resort: keep the entrance animation for normal loads, but never leave content blank.
    const t3 = window.setTimeout(() => {
      collect().forEach((node) => {
        if (!node.classList.contains("shown")) reveal(node);
      });
    }, 900);

    return () => {
      mo.disconnect();
      io?.disconnect();
      cancelAnimationFrame(frame);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      root.querySelectorAll("h2.reveal-pending").forEach((node) => node.classList.remove("reveal-pending"));
    };
  }, [pathname]);

  return null;
}
