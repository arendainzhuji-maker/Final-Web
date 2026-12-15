"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { TrackedLink } from "./TrackedLink";
import { Wordmark } from "./Wordmark";

import { directMailServices as services } from "@/lib/direct-mail-services";

export function Header() {
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const resident = pathname.startsWith("/local");

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    const read = () => {
      try {
        const parsed = JSON.parse(localStorage.getItem("lsm-saved") || "[]") as unknown;
        setSaved(Array.isArray(parsed) ? parsed.length : 0);
      } catch {
        setSaved(0);
      }
    };
    read();
    window.addEventListener("lsm-saved", read);
    window.addEventListener("storage", read);
    return () => {
      window.removeEventListener("lsm-saved", read);
      window.removeEventListener("storage", read);
    };
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="sticky top-3 z-40 px-3">
      <div
        className={`nav-arrive nav-shell mx-auto flex h-14 max-w-6xl items-center gap-3 rounded-full border border-white/70 bg-white/70 px-3 shadow-[0_10px_30px_rgba(32,40,32,0.08)] backdrop-blur-xl sm:px-4${scrolled ? " is-scrolled" : ""}`}
      >
        <Wordmark compact />
        {resident ? (
          <nav className="ml-auto hidden items-center gap-1 lg:flex" aria-label="Resident">
            <Link href="/local" className="nav-link inline-flex min-h-11 items-center rounded-full px-3 text-sm font-medium text-navy hover:text-blue">
              Explore offers
            </Link>
            <Link href="/local/saved" className="nav-link inline-flex min-h-11 items-center rounded-full px-3 text-sm font-medium text-navy hover:text-blue">
              Saved{saved > 0 ? ` (${saved})` : ""}
            </Link>
            <Link href="/" className="nav-link inline-flex min-h-11 items-center rounded-full px-3 text-sm font-medium text-navy hover:text-blue">
              Home
            </Link>
          </nav>
        ) : (
        <nav className="ml-auto hidden items-center gap-1 lg:flex" aria-label="Primary">
          <details className="relative">
            <summary className="nav-link flex min-h-11 cursor-pointer items-center rounded-full px-3 text-sm font-medium text-navy hover:text-blue">
              Services
            </summary>
            <div className="menu-panel absolute left-0 top-[calc(100%+0.4rem)] w-72 rounded-2xl border border-[#d7e4db] bg-white p-2 shadow-card">
              {services.map((link) => (
                <Link key={link.href} href={link.href} className="block rounded-xl px-3 py-2.5 text-sm text-navy transition-colors hover:bg-mist hover:text-blue">
                  {link.label}
                </Link>
              ))}
            </div>
          </details>
          <Link href="/community-projects" className="nav-link inline-flex min-h-11 items-center rounded-full px-3 text-sm font-medium text-navy hover:text-blue">Community Projects</Link>
          <Link href="/local" className="nav-link inline-flex min-h-11 items-center rounded-full px-3 text-sm font-medium text-navy hover:text-blue">Local Offers</Link>
          <Link href="/about" className="nav-link inline-flex min-h-11 items-center rounded-full px-3 text-sm font-medium text-navy hover:text-blue">
            About
          </Link>
          <TrackedLink href="/quote" event="quote_click" label="nav" className="btn ml-2">
            Get a Quote
          </TrackedLink>
        </nav>
        )}
        <button
          type="button"
          className="ml-auto inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#d7e4db] text-navy transition-colors hover:border-[#255b39]/35 hover:bg-white lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((value) => !value)}
        >
          <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
          <span aria-hidden className="flex w-4 flex-col gap-1.5">
            <span className="h-0.5 bg-navy" />
            <span className="h-0.5 bg-navy" />
            <span className="h-0.5 bg-navy" />
          </span>
        </button>
      </div>
      {open ? (
        <nav id="mobile-nav" className="menu-pop mx-auto mt-2 max-h-[80vh] overflow-y-auto max-w-6xl rounded-3xl border border-[#d7e4db] bg-white px-4 py-3 shadow-card lg:hidden" aria-label="Mobile">
          {resident ? (
            <>
              <Link href="/local" className="flex min-h-11 items-center text-base text-navy">Explore offers</Link>
              <Link href="/local/saved" className="flex min-h-11 items-center text-base text-navy">Saved{saved > 0 ? ` (${saved})` : ""}</Link>
              <Link href="/" className="flex min-h-11 items-center text-base text-navy">Home</Link>
            </>
          ) : (
            <>
              <p className="px-1 pt-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted">Services</p>
              {services.map((link) => (
                <Link key={link.href} href={link.href} className="flex min-h-11 items-center text-base text-navy">
                  {link.label}
                </Link>
              ))}
              <Link href="/community-projects" className="flex min-h-11 items-center text-base text-navy">Community Projects</Link>
              <Link href="/local" className="flex min-h-11 items-center text-base text-navy">Local Offers</Link>
              <Link href="/about" className="flex min-h-11 items-center text-base text-navy">
                About
              </Link>
              <TrackedLink href="/quote" event="quote_click" label="nav-mobile" className="btn mt-2 w-full">
                Get a Quote
              </TrackedLink>
            </>
          )}
        </nav>
      ) : null}
    </header>
  );
}
