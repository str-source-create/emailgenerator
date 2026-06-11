import Link from "next/link";
import { MailPlus } from "lucide-react";

import { NewsletterForm } from "@/app/admin/(dashboard)/newsletter/newsletter-form";
import { EmptyState } from "@/components/empty-state";
import { StatusPill } from "@/components/status-pill";
import { prisma } from "@/lib/db";

export default async function NewsletterGeneratorPage() {
  const [summaries, newsletters] = await Promise.all([
    prisma.articleSummary.findMany({
      where: { status: "APPROVED", approvedByAdmin: true },
      orderBy: { approvedAt: "desc" },
      take: 25,
      include: { article: { include: { source: true } } },
    }),
    prisma.newsletter.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
      include: { _count: { select: { items: true } } },
    }),
  ]);

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-zinc-950">
          Newsletter generator
        </h1>
        <p className="mt-1 text-sm text-zinc-600">
          Select approved summaries to create a ready-to-send plain text and
          HTML email.
        </p>
      </div>

      <section className="rounded-md border border-zinc-200 bg-white p-4">
        <div className="mb-4 flex items-center gap-2">
          <MailPlus size={18} className="text-teal-700" />
          <h2 className="font-semibold text-zinc-950">Approved summaries</h2>
        </div>
        {summaries.length === 0 ? (
          <EmptyState
            title="No approved summaries"
            description="Approve article summaries before generating a newsletter."
          />
        ) : (
          <NewsletterForm
            summaries={summaries.map((summary) => ({
              id: summary.id,
              headline: summary.headline,
              summary: summary.summary,
              source: summary.article.source.name,
              publishedAt: summary.article.publishedAt?.toLocaleDateString(),
            }))}
          />
        )}
      </section>

      <section className="rounded-md border border-zinc-200 bg-white">
        <div className="border-b border-zinc-200 px-4 py-3">
          <h2 className="font-semibold text-zinc-950">Recent newsletters</h2>
        </div>
        <div className="divide-y divide-zinc-200">
          {newsletters.map((newsletter) => (
            <Link
              key={newsletter.id}
              href={`/admin/newsletter/${newsletter.id}`}
              className="grid gap-2 px-4 py-4 hover:bg-zinc-50 md:grid-cols-[1fr_auto_auto]"
            >
              <div>
                <p className="font-medium text-zinc-950">{newsletter.title}</p>
                <p className="mt-1 text-sm text-zinc-600">
                  {newsletter.selectedSubject || newsletter.subjectOptions[0]}
                </p>
              </div>
              <span className="text-sm text-zinc-500">
                {newsletter._count.items} items
              </span>
              <StatusPill value={newsletter.status} />
            </Link>
          ))}
          {newsletters.length === 0 ? (
            <div className="p-4">
              <EmptyState
                title="No newsletters yet"
                description="Generated newsletters will appear here for review and reuse."
              />
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}
