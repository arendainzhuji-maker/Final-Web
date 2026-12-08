import type { Metadata } from "next";
import { AdvertiseSection } from "@/components/AdvertiseSection";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Advertise With Us | Last Stop Mail",
  description:
    "Ask about a spot in a future Last Stop Mail shared postcard or neighbourhood edition serving Edmonton, Calgary, and nearby Alberta communities.",
  path: "/advertise",
});

export default async function AdvertisePage({
  searchParams,
}: {
  searchParams: Promise<{ inquiry?: string; inqError?: string }>;
}) {
  const params = await searchParams;
  return (
    <main className="py-6">
      <AdvertiseSection sourcePath="/advertise" startOpen inquiry={params.inquiry === "1"} inqError={params.inqError || ""} />
    </main>
  );
}
