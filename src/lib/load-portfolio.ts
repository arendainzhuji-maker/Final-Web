import { listContent } from "@/lib/content";
import { listPublicCampaigns } from "@/lib/db";
import {
  editionPortfolioProjects,
  mergePortfolioProjects,
  studioPortfolioProjects,
  type PortfolioProject,
} from "@/lib/portfolio-projects";

function linkedEditionSlugs(studioItems: Awaited<ReturnType<typeof listContent>>) {
  return new Set(
    studioItems
      .flatMap((item) => [item.meta.editionSlug || "", ...(item.meta.editionLink || "").split("/").filter(Boolean).slice(-1)])
      .filter(Boolean),
  );
}

/** Studio project cards + published/archived editions, excluding demos and duplicate studio links. */
export async function loadPortfolioGallery(): Promise<PortfolioProject[]> {
  const studioItems = (await listContent("project", true)).filter((item) => !/demo|showcase/i.test(item.id) && !/demo|showcase/i.test(item.title));
  const studioProjects = studioPortfolioProjects(studioItems);
  const editions = editionPortfolioProjects(await listPublicCampaigns(), linkedEditionSlugs(studioItems)).filter(
    (project) => !/demo|showcase/i.test(project.slug) && !/demo|showcase/i.test(project.title),
  );
  return mergePortfolioProjects(studioProjects, editions);
}
