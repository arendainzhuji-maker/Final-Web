import type { Metadata } from "next";
import Link from "next/link";
import { ProjectGallery } from "@/components/community/ProjectGallery";
import { Crumbs } from "@/components/marketing";
import { loadPortfolioGallery } from "@/lib/load-portfolio";
import { pageMeta } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const published = (await loadPortfolioGallery()).length > 0;
  return pageMeta({
    title: "Our Work | Last Stop Mail",
    description: "Direct mail projects Last Stop Mail has published for communities in Edmonton, Calgary, and nearby Alberta.",
    path: "/our-work",
    noindex: !published,
  });
}

export default async function OurWorkPage() {
  const projects = await loadPortfolioGallery();
  return (
    <main className="pb-8">
      <div className="shell px-4 pt-12 md:pt-16">
        <Crumbs items={[{ name: "Home", href: "/" }, { name: "Our work" }]} />
      </div>
      {projects.length > 0 ? (
        <ProjectGallery projects={projects} />
      ) : (
        <div className="shell px-4 py-12">
          <h1 className="hero-line max-w-3xl font-serif text-4xl leading-tight text-navy sm:text-6xl">Real Projects. Real Communities.</h1>
          <p className="mt-8">
            <Link href="/quote" className="btn">
              Get a Free Quote
            </Link>
          </p>
        </div>
      )}
    </main>
  );
}
