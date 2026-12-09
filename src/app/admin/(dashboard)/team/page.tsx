import Link from "next/link";
import { TeamManager } from "@/components/admin/TeamManager";
import { listContent } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function TeamAdminPage() {
  const people = (await listContent("team", false));
  return (
    <main className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl text-navy">Team Management</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
          Add founders and team members shown on the About page. Unpublished profiles stay hidden from the public site. Do not publish names or photographs that have not been approved.
        </p>
        <p className="mt-2 text-sm">
          <Link href="/about" className="text-[#255b39]">
            View About page
          </Link>
          {" · "}
          <Link href="/admin/studio" className="text-[#255b39]">
            Open full Studio
          </Link>
        </p>
      </div>
      <TeamManager initial={people} />
    </main>
  );
}
