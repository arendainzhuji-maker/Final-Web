import Link from "next/link";
import { Wordmark } from "@/components/Wordmark";

const links = [
  ["Analytics", "/admin"],
  ["Campaigns", "/admin/campaigns"],
  ["Preview", "/admin/preview"],
  ["Team", "/admin/team"],
  ["Communities", "/admin/communities"],
  ["Studio", "/admin/studio"],
  ["Hero Showcase", "/admin/hero"],
  ["Printing Images", "/admin/printing"],
  ["Delivery Images", "/admin/delivery"],
  ["Subscribers", "/admin/subscribers"],
  ["Inquiries", "/admin/inquiries"],
  ["Password", "/admin/account"],
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-cream">
      <header className="sticky top-0 z-30 border-b border-navy/10 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4">
          <Wordmark href="/admin" compact />
          <nav className="flex items-center gap-3 overflow-x-auto text-sm text-ink/70" aria-label="Admin">
            {links.map(([label, href]) => (
              <Link key={href} href={href} className="whitespace-nowrap hover:text-navy">
                {label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex shrink-0 items-center gap-3 text-sm">
            <Link href="/" className="text-ink/70 hover:text-navy">
              View site
            </Link>
            <form action="/api/admin/logout" method="post">
              <button type="submit" className="text-ink/70 hover:text-navy">
                Log out
              </button>
            </form>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-4 py-8">{children}</div>
    </div>
  );
}
