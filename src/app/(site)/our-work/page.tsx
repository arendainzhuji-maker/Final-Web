import type { Metadata } from "next";
import { ProjectGallery } from "@/components/community/ProjectGallery";
import { Crumbs } from "@/components/marketing";
import { pageMeta } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMeta({
  title: "Our Work | Last Stop Mail",
  description: "Direct mail projects Last Stop Mail has published for communities in Edmonton, Calgary, and nearby Alberta.",
  path: "/our-work",
});

export default function OurWorkPage() {
  return (
    <main className="pb-8">
      <div className="shell px-4 pt-12 md:pt-16">
        <Crumbs items={[{ name: "Home", href: "/" }, { name: "Our work" }]} />
      </div>
      <ProjectGallery />
    </main>
  );
}
