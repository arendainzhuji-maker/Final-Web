import { HeroShowcase } from "@/components/admin/HeroShowcase";
import { listContent } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function HeroAdminPage() {
  return <HeroShowcase items={(await listContent("showcase"))} />;
}
