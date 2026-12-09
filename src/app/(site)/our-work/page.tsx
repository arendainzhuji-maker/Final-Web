import type { Metadata } from "next";
import Link from "next/link";
import { WorkReel } from "@/components/WorkReel";
import { Crumbs } from "@/components/marketing";
import { listContent } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const published = (await listContent("project", true)).length > 0;
  return pageMeta({
    title: "Our Work | Last Stop Mail",
    description: "Direct mail projects Last Stop Mail has published for communities in Edmonton, Calgary, and nearby Alberta.",
    path: "/our-work",
    noindex: !published,
  });
}

export default async function OurWorkPage() {
  const projects = (await listContent("project", true));
  return (
    <main className="shell px-4 py-12 md:py-16">
      <Crumbs items={[{ name: "Home", href: "/" }, { name: "Our work" }]} />
      <h1 className="hero-line mt-8 max-w-3xl font-serif text-4xl leading-tight text-navy sm:text-6xl">Real Projects. Real Communities.</h1>
      {projects.some((project) => project.imagePath) ? (
        <div className="mt-8">
          <WorkReel
            items={projects.map((project) => ({
              id: project.id,
              title: project.title,
              image: project.imagePath ? `/api/media/${encodeURIComponent(project.imagePath)}` : null,
              detail: [project.meta.community, project.meta.date].filter(Boolean).join(" · "),
            }))}
          />
        </div>
      ) : null}
      {projects.length === 0 ? (
        <p className="mt-8">
          <Link href="/quote" className="btn">
            Get a Free Quote
          </Link>
        </p>
      ) : null}
      <div className="mt-12 space-y-16">
        {projects.map((project) => (
          <article key={project.id} className="grid items-start gap-6 md:grid-cols-[1.1fr_0.9fr]">
            {project.imagePath ? (
              <img src={`/api/media/${encodeURIComponent(project.imagePath)}`} alt={project.title} className="w-full rounded-[1.75rem] object-cover" />
            ) : (
              <div className="min-h-48 rounded-[1.75rem] bg-[#dfe7da]" />
            )}
            <div>
              <h2 className="font-serif text-3xl text-navy">{project.title}</h2>
              <p className="mt-2 text-sm text-[#255b39]">{[project.meta.community, project.meta.date, project.meta.services].filter(Boolean).join(" · ")}</p>
              {project.body ? <p className="mt-4 text-base leading-relaxed text-navy">{project.body}</p> : null}
              {project.meta.quantity ? (
                <p className="mt-4 text-sm text-navy">
                  {project.meta.quantityKind === "completed" ? "Completed distribution" : "Planned distribution"}: {project.meta.quantity}
                </p>
              ) : null}
              {project.meta.engagement ? <p className="mt-2 text-sm text-navy">{project.meta.engagement}</p> : null}
              {project.meta.testimonial ? (
                <blockquote className="mt-5 border-l-2 border-[#255b39] pl-4 text-sm leading-relaxed text-navy">
                  {project.meta.testimonial}
                  {project.meta.testimonialBy ? <footer className="mt-2 text-[#255b39]">{project.meta.testimonialBy}</footer> : null}
                </blockquote>
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
