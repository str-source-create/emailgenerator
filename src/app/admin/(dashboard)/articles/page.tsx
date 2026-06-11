import Link from "next/link";
import { ExternalLink } from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { StatusPill } from "@/components/status-pill";
import { prisma } from "@/lib/db";

const articleStatuses = [
  "PENDING_SUMMARY",
  "PENDING_REVIEW",
  "APPROVED",
  "REJECTED",
  "ARCHIVED",
];

export default async function ArticlesPage({
  searchParams,
}: {
  searchParams?: Promise<{ status?: string }>;
}) {
  const params = await searchParams;
  const status = params?.status;
  const articles = await prisma.article.findMany({
    where: articleStatuses.includes(status || "")
      ? { status: status as never }
      : undefined,
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    take: 100,
    include: {
      source: true,
      summaries: { orderBy: { version: "desc" }, take: 1 },
    },
  });

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-zinc-950">
          Extracted articles
        </h1>
        <p className="mt-1 text-sm text-zinc-600">
          Review relevant articles, edit summaries, and approve items for
          newsletters.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Link
          href="/admin/articles"
          className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm font-medium text-zinc-700 hover:border-teal-700 hover:text-teal-800"
        >
          All
        </Link>
        {articleStatuses.map((item) => (
          <Link
            key={item}
            href={`/admin/articles?status=${item}`}
            className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm font-medium text-zinc-700 hover:border-teal-700 hover:text-teal-800"
          >
            {item.replaceAll("_", " ").toLowerCase()}
          </Link>
        ))}
      </div>

      <section className="rounded-md border border-zinc-200 bg-white">
        {articles.length === 0 ? (
          <div className="p-4">
            <EmptyState
              title="No articles found"
              description="Run extraction from the sources page to collect relevant rental news."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[940px] text-left text-sm">
              <thead className="bg-zinc-50 text-xs uppercase tracking-wide text-zinc-500">
                <tr>
                  <th className="px-4 py-3">Article</th>
                  <th className="px-4 py-3">Source</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Score</th>
                  <th className="px-4 py-3">Published</th>
                  <th className="px-4 py-3">Summary</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200">
                {articles.map((article) => (
                  <tr key={article.id}>
                    <td className="px-4 py-3">
                      <Link
                        href={`/admin/articles/${article.id}`}
                        className="font-medium text-zinc-950 hover:text-teal-800"
                      >
                        {article.title}
                      </Link>
                      <a
                        href={article.canonicalUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-1 flex items-center gap-1 text-xs text-teal-700"
                      >
                        Original link <ExternalLink size={12} />
                      </a>
                    </td>
                    <td className="px-4 py-3 text-zinc-600">
                      {article.source.name}
                    </td>
                    <td className="px-4 py-3">
                      <StatusPill value={article.status} />
                    </td>
                    <td className="px-4 py-3">
                      {(article.relevanceScore * 100).toFixed(0)}%
                    </td>
                    <td className="px-4 py-3 text-zinc-600">
                      {article.publishedAt?.toLocaleDateString() || "Unknown"}
                    </td>
                    <td className="px-4 py-3 text-zinc-600">
                      {article.summaries[0]?.headline || "Not generated"}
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
