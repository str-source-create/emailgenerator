import Link from "next/link";
import { ExternalLink, Pencil, Play, Trash2 } from "lucide-react";

import {
  deleteSourceAction,
  runAllExtractionAction,
  runSourceExtractionAction,
} from "@/app/admin/(dashboard)/sources/actions";
import { SourceForm } from "@/app/admin/(dashboard)/sources/source-form";
import { EmptyState } from "@/components/empty-state";
import { SubmitButton } from "@/components/submit-button";
import { StatusPill } from "@/components/status-pill";
import { prisma } from "@/lib/db";

export default async function SourcesPage() {
  const sources = await prisma.newsSource.findMany({
    orderBy: [{ active: "desc" }, { name: "asc" }],
    include: { _count: { select: { articles: true } } },
  });

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-950">News sources</h1>
          <p className="mt-1 text-sm text-zinc-600">
            Add RSS feeds first; use website scraping only when no feed exists.
          </p>
        </div>
        <form action={runAllExtractionAction}>
          <SubmitButton pendingText="Extracting..." className="gap-2">
            <Play size={16} /> Run all active sources
          </SubmitButton>
        </form>
      </div>

      <section className="rounded-md border border-zinc-200 bg-white p-4">
        <h2 className="mb-4 font-semibold text-zinc-950">Add source</h2>
        <SourceForm />
      </section>

      <section className="rounded-md border border-zinc-200 bg-white">
        <div className="border-b border-zinc-200 px-4 py-3">
          <h2 className="font-semibold text-zinc-950">Configured sources</h2>
        </div>
        {sources.length === 0 ? (
          <div className="p-4">
            <EmptyState
              title="No sources yet"
              description="Add an RSS feed or website URL to begin collecting rental-related news."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-zinc-50 text-xs uppercase tracking-wide text-zinc-500">
                <tr>
                  <th className="px-4 py-3">Source</th>
                  <th className="px-4 py-3">Market</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Articles</th>
                  <th className="px-4 py-3">Last fetched</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200">
                {sources.map((source) => (
                  <tr key={source.id}>
                    <td className="px-4 py-3">
                      <div className="font-medium text-zinc-950">{source.name}</div>
                      <a
                        href={source.rssFeedUrl || source.url}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-1 inline-flex items-center gap-1 text-xs text-teal-700 hover:text-teal-900"
                      >
                        {source.rssFeedUrl ? "RSS feed" : "Website"}
                        <ExternalLink size={12} />
                      </a>
                    </td>
                    <td className="px-4 py-3 text-zinc-600">
                      {source.countryMarket}
                    </td>
                    <td className="px-4 py-3">
                      <StatusPill value={source.status} />
                    </td>
                    <td className="px-4 py-3">{source._count.articles}</td>
                    <td className="px-4 py-3 text-zinc-600">
                      {source.lastFetchedAt?.toLocaleString() || "Never"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-2">
                        <Link
                          href={`/admin/sources/${source.id}`}
                          className="inline-flex h-9 items-center gap-1 rounded-md border border-zinc-300 px-3 text-xs font-semibold text-zinc-700 hover:border-teal-700 hover:text-teal-800"
                        >
                          <Pencil size={14} /> Edit
                        </Link>
                        <form action={runSourceExtractionAction}>
                          <input type="hidden" name="sourceId" value={source.id} />
                          <button
                            type="submit"
                            className="inline-flex h-9 items-center gap-1 rounded-md border border-zinc-300 px-3 text-xs font-semibold text-zinc-700 hover:border-teal-700 hover:text-teal-800"
                          >
                            <Play size={14} /> Extract
                          </button>
                        </form>
                        <form action={deleteSourceAction}>
                          <input type="hidden" name="sourceId" value={source.id} />
                          <button
                            type="submit"
                            className="inline-flex h-9 items-center gap-1 rounded-md border border-rose-200 px-3 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                          >
                            <Trash2 size={14} /> Delete
                          </button>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
