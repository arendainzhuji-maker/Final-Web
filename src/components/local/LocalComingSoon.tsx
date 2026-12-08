import Link from "next/link";
import { LocalNewsletter } from "@/components/Directory";

export function LocalComingSoon({
  sourcePath = "/local",
  subscribed,
  subError,
}: {
  sourcePath?: string;
  subscribed?: boolean;
  subError?: string;
}) {
  return (
    <main>
      <section className="hero-wash shell px-4 pb-10 pt-12 text-center md:pb-12 md:pt-16">
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-[#255b39]">
          Good Things Grow Locally.
        </p>
        <h1 className="mx-auto mt-3 max-w-3xl font-serif text-[clamp(2.1rem,1rem+4.5vw,4.2rem)] font-bold leading-[1.02] tracking-[-0.03em] text-[#202820]">
          Community Editions
          <span className="block text-[#255b39]">Coming Soon.</span>
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[#202820]/75 md:text-lg">
          We&apos;re putting the finishing touches on your neighbourhood business guide.
          Check back shortly to discover local favourites and special offers.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link href="/community-projects" className="btn">
            See our community projects
          </Link>
          <Link href="/quote" className="btn-line">
            Advertise with us
          </Link>
        </div>
      </section>

      <p className="shell px-4 pb-4 text-center font-serif text-2xl text-[#255b39]">Good Things Grow Locally.</p>
      <p className="shell px-4 pb-10 text-center text-sm text-[#202820]/60">Proudly serving Edmonton & Calgary. Alberta focused.</p>

      <div className="shell px-4 pb-16">
        <LocalNewsletter sourcePath={sourcePath} initialSuccess={subscribed} initialError={subError || ""} />
      </div>
    </main>
  );
}
