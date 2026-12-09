import { DeliveryAssets } from "@/components/admin/DeliveryAssets";
import { listContent } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function DeliveryAdminPage() {
  return <DeliveryAssets items={(await listContent("showcase"))} />;
}
