import { notFound } from "next/navigation";
import { CampaignEditor } from "@/components/admin/CampaignEditor";
import { getEditor } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function CampaignPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const editor = (await getEditor(id));
  if (!editor) notFound();
  return <CampaignEditor initial={editor} />;
}
