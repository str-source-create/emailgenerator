import Link from "next/link";

import { LoginForm } from "@/app/admin/login/login-form";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6 py-10">
      <div className="w-full max-w-md">
        <Link href="/" className="mb-8 block text-sm font-semibold text-zinc-950">
          Rental News Extractor
        </Link>
        <div className="rounded-md border border-zinc-200 bg-white p-6 shadow-sm">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-teal-700">
            Admin
          </p>
          <h1 className="text-2xl font-semibold text-zinc-950">
            Sign in to manage news briefs
          </h1>
          <p className="mt-2 text-sm leading-6 text-zinc-600">
            Use the seeded admin account or the admin user configured in your
            database.
          </p>
          <div className="mt-6">
            <LoginForm />
          </div>
        </div>
      </div>
    </main>
  );
}
