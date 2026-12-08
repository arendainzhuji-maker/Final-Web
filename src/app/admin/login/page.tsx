import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { getSession } from "@/lib/session";

export const dynamic = "force-dynamic";

function safeNext(value?: string) {
  if (!value || !value.startsWith("/admin") || value.startsWith("//") || value.includes("\\")) return "/admin";
  return value;
}

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const params = await searchParams;
  const next = safeNext(params.next);
  const session = await getSession();
  if (session) redirect(next);
  return (
    <main className="flex min-h-screen items-center justify-center bg-cream px-4 py-12">
      <LoginForm next={next} />
    </main>
  );
}
