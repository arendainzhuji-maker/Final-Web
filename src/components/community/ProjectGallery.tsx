import Link from "next/link";
import type { PortfolioProject } from "@/lib/portfolio-projects";

export function ProjectGallery({
  projects,
  heading = true,
}: {
  projects: PortfolioProject[];
  heading?: boolean;
}) {
  if (projects.length === 0) return null;

  return (
    <section className="shell px-4 py-14 md:py-16">
      {heading ? (
        <div className="mx-auto max-w-3xl text-center md:mx-0 md:max-w-2xl md:text-left">
          <h2 className="font-serif text-3xl leading-tight text-[#173d2b] md:text-[2.75rem]">Real Projects. Real Communities.</h2>
          <p className="mt-3 text-base leading-relaxed text-[#202820]/65">
            Connecting local businesses with the communities they serve.
          </p>
        </div>
      ) : null}

      <ul className={`cp-portfolio ${heading ? "mt-9" : ""}`}>
        {projects.map((project) => {
          const place = project.neighbourhoods || project.city;

          return (
            <li key={project.id} className="cp-portfolio-card watch">
              <p className="cp-portfolio-status">{project.status}</p>
              <h3 className="cp-portfolio-title font-serif text-[#173d2b]">{project.title}</h3>
              {place ? <p className="cp-portfolio-place">{place}</p> : null}
              {project.date ? <p className="cp-portfolio-date">{project.date}</p> : null}
              {project.description ? (
                <>
                  <hr className="cp-portfolio-rule" />
                  <p className="cp-portfolio-copy">{project.description}</p>
                </>
              ) : null}
              <div className="cp-portfolio-actions">
                <Link href={project.href} className="btn">
                  View Project <span aria-hidden="true">→</span>
                </Link>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
