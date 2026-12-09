import { Studio } from "@/components/admin/Studio";
import { listContent } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function StudioPage() {
  return <Studio items={(await listContent())} />;
}
