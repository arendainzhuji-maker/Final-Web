import { PrintingAssets } from "@/components/admin/PrintingAssets";
import { listContent } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function PrintingAdminPage() {
  return <PrintingAssets items={(await listContent("showcase"))} />;
}
