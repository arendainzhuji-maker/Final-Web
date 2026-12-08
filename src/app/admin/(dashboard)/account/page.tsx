import { PasswordForm } from "@/components/admin/PasswordForm";

export const dynamic = "force-dynamic";

export default function AccountPage() {
  return (
    <main>
      <h1 className="font-serif text-4xl text-navy">Password</h1>
      <p className="mt-2 max-w-lg text-sm text-ink/65">Use at least 10 characters. This replaces the password in the admin sign-in.</p>
      <div className="mt-6">
        <PasswordForm />
      </div>
    </main>
  );
}