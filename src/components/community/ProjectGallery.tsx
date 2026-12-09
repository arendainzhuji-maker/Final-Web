"use client";

import Link from "next/link";
import type { PortfolioProject } from "@/lib/portfolio-projects";

export function ProjectGallery({ projects }: { projects: PortfolioProject[] }) {
  if (projects.length === 0) return null;

  return (
    <section className="shell px-4 py-16 md:py-20">
      <div className="mx-auto max-w-3xl text-center md:mx-0 md:max-w-2xl md:text-left">
        <h2 className="font-serif text-3xl leading-tight text-[#202820] md:text-5xl">Real Projects. Real Communities.</h2>
        <p className="mt-3 text-base leading-relaxed text-[#202820]/70">
          Bringing local businesses and neighbourhoods together, one community at a time.
        </p>
      </div>

      <ul className="cp-portfolio mt-10">
        {projects.map((project) => (
          <li key={project.id} className="cp-portfolio-card watch">
            {project.frontImage || project.backImage ? (
              <div className="cp-postcard-stage" aria-hidden={false}>
                <PostcardStack front={project.frontImage} back={project.backImage} title={project.title} href={project.href} />
              </div>
            ) : (
              <div className="cp-postcard-stage cp-postcard-stage-empty" aria-hidden="true">
                <div className="cp-coming-soon">
                  <span className="cp-coming-soon-mark" aria-hidden="true" />
                  <span className="cp-coming-soon-label">Coming Soon</span>
                  <span className="cp-coming-soon-sub">Postcard design in progress</span>
                </div>
              </div>
            )}

            <div className="cp-portfolio-body">
              <p className="cp-portfolio-status">{project.status}</p>
              <h3 className="font-serif text-2xl leading-tight text-[#202820]">{project.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#255b39]">
                {[project.city, project.neighbourhoods].filter(Boolean).filter((value, index, list) => list.indexOf(value) === index).join(" · ")}
              </p>
              {project.date ? <p className="mt-1 text-sm text-[#202820]/70">{project.date}</p> : null}

              <dl className="mt-4 space-y-1.5 text-sm text-[#202820]/85">
                {project.households ? (
                  <div>
                    <dt className="inline font-medium text-[#202820]">Households targeted: </dt>
                    <dd className="inline">{project.households}</dd>
                  </div>
                ) : null}
                {project.businesses ? (
                  <div>
                    <dt className="inline font-medium text-[#202820]">Participating businesses: </dt>
                    <dd className="inline">{project.businesses}</dd>
                  </div>
                ) : null}
                {project.deliveryMethod ? (
                  <div>
                    <dt className="inline font-medium text-[#202820]">Delivery: </dt>
                    <dd className="inline">{project.deliveryMethod}</dd>
                  </div>
                ) : null}
              </dl>

              {project.description ? (
                <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-[#202820]/75">{project.description}</p>
              ) : null}

              <div className="cp-portfolio-actions mt-5 flex flex-wrap items-center gap-3">
                <Link href={project.href} className="btn">
                  View Project
                </Link>
                {project.localHref ? (
                  <Link href={project.localHref} className="text-sm font-semibold text-[#255b39] hover:underline">
                    Explore Local Businesses →
                  </Link>
                ) : null}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function PostcardStack({
  front,
  back,
  title,
  href,
}: {
  front: string | null;
  back: string | null;
  title: string;
  href: string;
}) {
  const primary = front || back;
  if (!primary) return null;

  return (
    <Link href={href} className="cp-postcard-stack" aria-label={`View ${title} postcard artwork`}>
      {back && front ? (
        <span className="cp-postcard cp-postcard-back">
          <img src={back} alt="" className="cp-postcard-art" loading="lazy" />
        </span>
      ) : null}
      <span className={`cp-postcard cp-postcard-front ${back && front ? "" : "is-solo"}`}>
        <img src={primary} alt="" className="cp-postcard-art" loading="lazy" />
      </span>
    </Link>
  );
}
