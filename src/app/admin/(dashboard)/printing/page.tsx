import { PrintingAssets } from "@/components/admin/PrintingAssets";
import { listContent } from "@/lib/content";

export const dynamic = "force-dynamic";

export default function PrintingAdminPage() {
  return <PrintingAssets items={listContent("showcase")} />;
}
