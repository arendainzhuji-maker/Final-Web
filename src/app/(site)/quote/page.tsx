import type { Metadata } from "next";
import { Crumbs, PageIntro } from "@/components/marketing";
import { QuoteForm } from "@/components/QuoteForm";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbJsonLd, pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Request a Quote | Last Stop Mail",
  description:
    "Request a quote for direct mail consulting, design, printing, distribution or a complete campaign in Edmonton, Calgary and nearby Alberta communities. Inquiries go to info@laststopmail.com.",
  path: "/quote",
});

export default async function QuotePage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string; city?: string; product?: string }>;
}) {
  const params = await searchParams;
  return (
    <main className="shell px-4 py-12 md:py-16">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Get a quote", path: "/quote" },
        ])}
      />
      <Crumbs items={[{ name: "Home", href: "/" }, { name: "Get a quote" }]} />
      <div className="mt-8">
        <PageIntro title="Get a quote">
          <p>
            Choose an individual service or a complete campaign. Tell us what you know so far, even if you're just getting started. We’ll confirm the scope, pricing and timing with you.
          </p>
        </PageIntro>
      </div>
      <div className="mt-10 max-w-3xl rounded-[1.75rem] border border-[#d7e4db] bg-white p-5 shadow-card sm:p-7">
        <QuoteForm variant="general" sourcePath="/quote" defaultService={params.service || ""} defaultCity={params.city || ""} defaultProduct={params.product || ""} />
      </div>
    </main>
  );
}
