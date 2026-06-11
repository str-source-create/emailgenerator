import Link from "next/link";

import { SubscriberForm } from "@/components/subscriber-form";

export default function SubscribePage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-3xl px-6 py-8 lg:px-8">
        <nav className="mb-12 flex items-center justify-between text-sm">
          <Link href="/" className="font-semibold text-zinc-950">
            Rental News Extractor
          </Link>
          <Link
            href="/admin/login"
            className="rounded-md border border-zinc-300 px-3 py-2 font-medium text-zinc-800 hover:border-teal-700 hover:text-teal-800"
          >
            Admin login
          </Link>
        </nav>
        <div className="mb-8">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-teal-700">
            Subscribe
          </p>
          <h1 className="text-3xl font-semibold text-zinc-950">
            Receive rental news briefs built for practical client conversations.
          </h1>
          <p className="mt-4 text-base leading-7 text-zinc-600">
            Pick the topics and markets that matter to you. The admin team can
            review and approve every summary before a newsletter is sent.
          </p>
        </div>
        <div className="rounded-md border border-zinc-200 bg-white p-5">
          <SubscriberForm />
        </div>
      </div>
    </main>
  );
}
