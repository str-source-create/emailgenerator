import { CheckCircle2, CircleAlert } from "lucide-react";

import { rentalKeywords } from "@/lib/extraction/keywords";

const envChecks = [
  { name: "DATABASE_URL", required: true },
  { name: "AUTH_SECRET", required: true },
  { name: "OPENAI_API_KEY", required: false },
  { name: "OPENAI_MODEL", required: false },
  { name: "CRON_SECRET", required: false },
  { name: "NEXT_PUBLIC_APP_URL", required: false },
];

export default function SettingsPage() {
  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-zinc-950">Settings</h1>
        <p className="mt-1 text-sm text-zinc-600">
          Runtime configuration, extraction keywords, and scheduled-job endpoint.
        </p>
      </div>

      <section className="rounded-md border border-zinc-200 bg-white p-4">
        <h2 className="font-semibold text-zinc-950">Environment</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {envChecks.map((item) => {
            const configured = Boolean(process.env[item.name]);
            const Icon = configured ? CheckCircle2 : CircleAlert;

            return (
              <div
                key={item.name}
                className="flex items-center justify-between rounded-md border border-zinc-200 px-3 py-2"
              >
                <div>
                  <p className="font-mono text-sm text-zinc-900">{item.name}</p>
                  <p className="text-xs text-zinc-500">
                    {item.required ? "Required" : "Optional"}
                  </p>
                </div>
                <Icon
                  size={18}
                  className={configured ? "text-emerald-700" : "text-amber-600"}
                />
              </div>
            );
          })}
        </div>
      </section>

      <section className="rounded-md border border-zinc-200 bg-white p-4">
        <h2 className="font-semibold text-zinc-950">Cron endpoint</h2>
        <p className="mt-2 text-sm leading-6 text-zinc-600">
          Configure Vercel Cron or another scheduler to call{" "}
          <code className="rounded bg-zinc-100 px-1 py-0.5">
            /api/cron/extract
          </code>{" "}
          with the bearer token from <code>CRON_SECRET</code>.
        </p>
      </section>

      <section className="rounded-md border border-zinc-200 bg-white p-4">
        <h2 className="font-semibold text-zinc-950">Rental relevance keywords</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {rentalKeywords.map((keyword) => (
            <span
              key={keyword}
              className="rounded bg-sky-50 px-2 py-1 text-xs font-medium text-sky-700 ring-1 ring-sky-200"
            >
              {keyword}
            </span>
          ))}
        </div>
      </section>

      <section className="rounded-md border border-amber-200 bg-amber-50 p-4">
        <h2 className="font-semibold text-amber-950">Email delivery TODO</h2>
        <p className="mt-2 text-sm leading-6 text-amber-900">
          TODO: Add a Resend/Postmark send action after choosing the verified
          sending domain and sender address. Exact next step: create an
          `EmailProvider` implementation that posts generated newsletter HTML and
          plain text to the selected provider API, then add a protected send
          button to newsletter detail pages.
        </p>
      </section>
    </div>
  );
}
