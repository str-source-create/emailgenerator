import Link from "next/link";
import { ArrowRight, FileText, MailCheck, Radar, ShieldCheck } from "lucide-react";

import { SubscriberForm } from "@/components/subscriber-form";

const pipelineSteps = [
  { label: "RSS-first source collection", icon: Radar },
  { label: "Rental relevance filtering", icon: ShieldCheck },
  { label: "Client-friendly summaries", icon: FileText },
  { label: "Newsletter-ready output", icon: MailCheck },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50">
      <section className="border-b border-zinc-200 bg-white">
        <div className="mx-auto grid min-h-[88vh] max-w-6xl gap-10 px-6 py-8 md:grid-cols-[1fr_0.9fr] md:items-center lg:px-8">
          <div>
            <nav className="mb-16 flex items-center justify-between text-sm">
              <span className="font-semibold text-zinc-950">
                Rental News Extractor
              </span>
              <Link
                href="/admin/login"
                className="rounded-md border border-zinc-300 px-3 py-2 font-medium text-zinc-800 hover:border-teal-700 hover:text-teal-800"
              >
                Admin login
              </Link>
            </nav>
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-teal-700">
              Rental intelligence to email in minutes
            </p>
            <h1 className="max-w-3xl text-4xl font-semibold leading-tight text-zinc-950 sm:text-5xl">
              Collect rental news, approve summaries, and send useful client
              briefs.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-zinc-600">
              The app tracks selected rental news sources, filters for short-term
              rental, long-term rental, regulation, property management, and
              investment relevance, then creates newsletter copy with original
              summaries and source links.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/subscribe"
                className="inline-flex h-11 items-center gap-2 rounded-md bg-teal-700 px-4 text-sm font-semibold text-white hover:bg-teal-800"
              >
                Subscribe <ArrowRight size={16} />
              </Link>
              <Link
                href="/admin/login"
                className="inline-flex h-11 items-center rounded-md border border-zinc-300 px-4 text-sm font-semibold text-zinc-800 hover:border-teal-700 hover:text-teal-800"
              >
                Open dashboard
              </Link>
            </div>
          </div>

          <div className="rounded-md border border-zinc-200 bg-slate-50 p-4 shadow-sm">
            <div className="rounded-md border border-zinc-200 bg-white p-4">
              <div className="mb-4 flex items-center justify-between border-b border-zinc-200 pb-3">
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.16em] text-zinc-500">
                    Today
                  </p>
                  <h2 className="text-lg font-semibold text-zinc-950">
                    News brief pipeline
                  </h2>
                </div>
                <span className="rounded bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200">
                  active
                </span>
              </div>
              <div className="grid gap-3">
                {pipelineSteps.map((step, index) => {
                  const Icon = step.icon;

                  return (
                    <div
                      key={step.label}
                      className="grid grid-cols-[40px_1fr_auto] items-center gap-3 rounded-md border border-zinc-200 bg-white p-3"
                    >
                      <div className="flex h-10 w-10 items-center justify-center rounded-md bg-teal-50 text-teal-800">
                        <Icon size={18} />
                      </div>
                      <span className="text-sm font-medium text-zinc-800">
                        {step.label}
                      </span>
                      <span className="text-xs text-zinc-500">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-8 px-6 py-14 md:grid-cols-[0.8fr_1.2fr] lg:px-8">
        <div>
          <h2 className="text-2xl font-semibold text-zinc-950">
            Get the finished brief
          </h2>
          <p className="mt-3 text-sm leading-6 text-zinc-600">
            Choose your rental interests and market so future email briefs can
            stay focused on the topics clients actually care about.
          </p>
        </div>
        <div className="rounded-md border border-zinc-200 bg-white p-5">
          <SubscriberForm />
        </div>
      </section>
    </main>
  );
}
