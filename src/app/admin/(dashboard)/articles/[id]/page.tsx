import Link from "next/link";
import { ExternalLink, Play } from "lucide-react";
import { notFound } from "next/navigation";

import {
  approveSummaryAction,
  regenerateSummaryAction,
  rejectArticleAction,
} from "@/app/admin/(dashboard)/articles/actions";
import { SummaryEditForm } from "@/app/admin/(dashboard)/articles/summary-edit-form";
import { SubmitButton } from "@/components/submit-button";
import { StatusPill } from "@/components/status-pill";
import { prisma } from "@/lib/db";

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const article = await prisma.article.findUnique({
    where: { id },
    include: {
      source: true,
      summaries: { orderBy: { version: "desc" } },
    },
  });

  if (!article) {
    notFound();
  }

  const latestSummary = article.summaries[0];

  return (
    <div className="grid gap-6">
      <div>
        <Link
          href="/admin/articles"
          className="text-sm font-medium text-teal-700 hover:text-teal-900"
        >
          Back to articles
        </Link>
        <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="max-w-4xl text-2xl font-semibold text-zinc-950">
              {article.title}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-zinc-600">
              <span>{article.source.name}</span>
              <StatusPill value={article.status} />
              <span>{(article.relevanceScore * 100).toFixed(0)}% relevance</span>
              <a
                href={article.canonicalUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-teal-700"
              >
                Source link <ExternalLink size={13} />
              </a>
            </div>
          </div>
          <form action={regenerateSummaryAction}>
            <input type="hidden" name="articleId" value={article.id} />
            <SubmitButton pendingText="Generating..." className="gap-2">
              <Play size={16} /> Regenerate summary
            </SubmitButton>
          </form>
        </div>
      </div>

      <section className="grid gap-4 rounded-md border border-zinc-200 bg-white p-4">
        <h2 className="font-semibold text-zinc-950">Article metadata</h2>
        <dl className="grid gap-4 text-sm md:grid-cols-3">
          <div>
            <dt className="text-zinc-500">Published</dt>
            <dd className="mt-1 font-medium text-zinc-900">
              {article.publishedAt?.toLocaleString() || "Unknown"}
            </dd>
          </div>
          <div>
            <dt className="text-zinc-500">Author</dt>
            <dd className="mt-1 font-medium text-zinc-900">
              {article.author || "Unknown"}
            </dd>
          </div>
          <div>
            <dt className="text-zinc-500">Category</dt>
            <dd className="mt-1 font-medium text-zinc-900">
              {article.relevanceCategory || "Uncategorized"}
            </dd>
          </div>
        </dl>
        <p className="text-sm leading-6 text-zinc-600">
          {article.excerpt || "No excerpt was available from the source."}
        </p>
        <div className="flex flex-wrap gap-2">
          {article.tags.map((tag) => (
            <span
              key={tag}
              className="rounded bg-sky-50 px-2 py-1 text-xs font-medium text-sky-700 ring-1 ring-sky-200"
            >
              {tag}
            </span>
          ))}
        </div>
      </section>

      {latestSummary ? (
        <section className="grid gap-4 rounded-md border border-zinc-200 bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold text-zinc-950">
                Summary version {latestSummary.version}
              </h2>
              <p className="text-sm text-zinc-600">
                Model: {latestSummary.aiModelUsed}
              </p>
            </div>
            <StatusPill value={latestSummary.status} />
          </div>
          <SummaryEditForm summary={latestSummary} />
          <div className="flex flex-wrap gap-3 border-t border-zinc-200 pt-4">
            <form action={approveSummaryAction}>
              <input type="hidden" name="summaryId" value={latestSummary.id} />
              <SubmitButton pendingText="Approving...">Approve summary</SubmitButton>
            </form>
            <form action={rejectArticleAction} className="flex flex-wrap gap-2">
              <input type="hidden" name="articleId" value={article.id} />
              <input
                name="rejectionReason"
                placeholder="Reason"
                className="h-10 rounded-md border border-zinc-300 px-3 text-sm outline-none focus:border-rose-600"
              />
              <button
                type="submit"
                className="inline-flex h-10 items-center rounded-md border border-rose-200 px-4 text-sm font-semibold text-rose-700 hover:bg-rose-50"
              >
                Reject article
              </button>
            </form>
          </div>
        </section>
      ) : (
        <section className="rounded-md border border-zinc-200 bg-white p-6">
          <h2 className="font-semibold text-zinc-950">No summary yet</h2>
          <p className="mt-1 text-sm text-zinc-600">
            Generate a summary to review and approve this article.
          </p>
        </section>
      )}
    </div>
  );
}
