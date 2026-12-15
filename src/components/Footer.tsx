"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { site } from "@/lib/config";
import { TrackedLink } from "./TrackedLink";
import { Wordmark } from "./Wordmark";

export function Footer() {
  const resident = usePathname().startsWith("/local");
  if (resident) {
    return (
      <footer className="mt-8 border-t border-[#d7e4db] bg-[#eef3ef]">
        <div className="shell flex flex-col gap-4 py-8 text-sm">
          <Wordmark />
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            <Link className="min-h-11 inline-flex items-center text-navy hover:text-blue" href="/local">Explore offers</Link>
            <Link className="min-h-11 inline-flex items-center text-navy hover:text-blue" href="/local/saved">Saved offers</Link>
            <Link className="min-h-11 inline-flex items-center text-muted hover:text-navy" href="/">For businesses</Link>
          </div>
          <TrackedLink className="text-navy hover:text-blue" href={`mailto:${site.inquiriesEmail}`} event="contact_click" label="email-resident" source="resident">
            {site.inquiriesEmail}
          </TrackedLink>
          <TrackedLink className="text-navy hover:text-blue" href={`tel:${site.phoneTel}`} event="contact_click" label="phone-resident" source="resident">
            {site.phoneDisplay}
          </TrackedLink>
          <p className="text-muted">{site.mailingAddress}</p>
        </div>
      </footer>
    );
  }
  return (
    <footer className="mt-8 border-t border-[#d7e4db] bg-[#eef3ef]">
      <div className="shell grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2 lg:col-span-1">
          <Wordmark />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
            Your last stop for everything direct mail. Strategy, design, printing and distribution for businesses in Edmonton, Calgary and surrounding Alberta communities.
          </p>
        </div>
        <div className="text-sm">
          <p className="font-medium text-navy">Services</p>
          <Link className="mt-3 flex min-h-11 items-center text-navy hover:text-blue" href="/consulting">Direct mail consulting</Link>
          <Link className="flex min-h-11 items-center text-navy hover:text-blue" href="/design">Design services</Link>
          <Link className="flex min-h-11 items-center text-navy hover:text-blue" href="/direct-mail">Full-service campaigns</Link>
          <Link className="flex min-h-11 items-center text-navy hover:text-blue" href="/printing">
            Printing services
          </Link>
          <Link className="flex min-h-11 items-center text-navy hover:text-blue" href="/delivery">
            Direct mail delivery
          </Link>
          <Link className="flex min-h-11 items-center text-navy hover:text-blue" href="/community-projects">
            Community projects
          </Link>
        </div>
        <div className="text-sm">
          <p className="font-medium text-navy">Visit</p>
          <Link className="mt-3 flex min-h-11 items-center text-navy hover:text-blue" href="/local">
            Local Offers
          </Link>
          <Link className="flex min-h-11 items-center text-navy hover:text-blue" href="/edmonton">
            Edmonton
          </Link>
          <Link className="flex min-h-11 items-center text-navy hover:text-blue" href="/calgary">
            Calgary
          </Link>
          <Link className="flex min-h-11 items-center text-navy hover:text-blue" href="/about">
            About
          </Link>
          <Link className="flex min-h-11 items-center text-navy hover:text-blue" href="/our-work">
            Our work
          </Link>
          <Link className="flex min-h-11 items-center text-navy hover:text-blue" href="/privacy">
            Privacy
          </Link>
          <Link className="flex min-h-11 items-center text-navy hover:text-blue" href="/terms">
            Terms
          </Link>
        </div>
        <div className="text-sm">
          <p className="font-medium text-navy">Contact</p>
          <TrackedLink className="mt-3 flex min-h-11 items-center text-navy hover:text-blue" href={`mailto:${site.inquiriesEmail}`} event="contact_click" label="email-footer">
            {site.inquiriesEmail}
          </TrackedLink>
          <TrackedLink className="flex min-h-11 items-center text-navy hover:text-blue" href={`tel:${site.phoneTel}`} event="contact_click" label="phone-footer">
            {site.phoneDisplay}
          </TrackedLink>
          <p className="mt-2 text-muted">{site.mailingAddress}</p>
        </div>
      </div>
    </footer>
  );
}
