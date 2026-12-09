import { CommunitiesManager } from "@/components/admin/CommunitiesManager";
import { listCommunities } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function CommunitiesPage() {
  const communities = (await listCommunities());
  return (
    <main>
      <h1 className="font-serif text-4xl text-navy">Communities</h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
        These are the places residents can choose on the local page. A campaign still opens from its own address. Removing a community does not delete its campaigns or break a printed QR code.
      </p>
      <div className="mt-6">
        <CommunitiesManager communities={communities} />
      </div>
    </main>
  );
}
