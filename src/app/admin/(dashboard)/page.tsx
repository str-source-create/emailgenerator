import Link from "next/link";
import { ArrowRight, Database, FileCheck, Mail, Rss, Users } from "lucide-react";

import { StatusPill } from "@/components/status-pill";
import { prisma } from "@/lib/db";

export default async function AdminDashboardPage() {
  const [
    activeSources,
    pendingArticles,
    approvedSummaries,
    subscribers,
    newsletters,
    recentRuns,
  ] = await Promise.all([
    prisma.newsSource.count({ where: { active: true } }),
    prisma.article.count({ where: { status: "PENDING_REVIEW" } }),
    prisma.articleSummary.count({ where: { status: "APPROVED" } }),
    prisma.subscriber.count({ where: { status: "ACTIVE" } }),
    prisma.newsletter.count(),
    prisma.extractionRun.findMany({
      orderBy: { startedAt: "desc" },
      take: 5,
      include: { source: true },
    }),
  ]);

  const stats = [
    { label: "Active sources", value: activeSources, icon: Rss, href: "/admin/sources" },
    {
      label: "Pending articles",
      value: pendingArticles,
      icon: FileCheck,
      href: "/admin/articles",
    },
    {
      label: "Approved summaries",
      value: approvedSummaries,
      icon: Database,
      href: "/admin/articles?status=APPROVED",
    },
    {
      label: "Subscribers",
      value: subscribers,
      icon: Users,
      href: "/admin/subscribers",
    },
    {
      label: "Newsletters",
      value: newsletters,
      icon: Mail,
      href: "/admin/newsletter",
    },
  ];

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-950">Dashboard</h1>
          <p className="mt-1 text-sm text-zinc-600">
            Operational snapshot for the rental news extraction workflow.
          </p>
        </div>
        <Link
          href="/admin/sources"
          className="inline-flex h-10 items-center gap-2 rounded-md bg-teal-700 px-4 text-sm font-semibold text-white hover:bg-teal-800"
        >
          Manage sources <ArrowRight size={16} />
        </Link>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <Link
              key={stat.label}
              href={stat.href}
              className="rounded-md border border-zinc-200 bg-white p-4 hover:border-teal-300"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-zinc-600">
                  {stat.label}
                </span>
                <Icon size={18} className="text-teal-700" />
              </div>
              <p className="mt-4 text-3xl font-semibold text-zinc-950">
                {stat.value}
              </p>
            </Link>
          );
        })}
      </section>

      <section className="rounded-md border border-zinc-200 bg-white">
        <div className="border-b border-zinc-200 px-4 py-3">
          <h2 className="font-semibold text-zinc-950">Recent extraction runs</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-zinc-50 text-xs uppercase tracking-wide text-zinc-500">
              <tr>
                <th className="px-4 py-3">Started</th>
                <th className="px-4 py-3">Source</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Found</th>
                <th className="px-4 py-3">Saved</th>
                <th className="px-4 py-3">Rejected</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200">
              {recentRuns.map((run) => (
                <tr key={run.id}>
                  <td className="px-4 py-3 text-zinc-600">
                    {run.startedAt.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 font-medium text-zinc-900">
                    {run.source?.name || "All active sources"}
                  </td>
                  <td className="px-4 py-3">
                    <StatusPill value={run.status} />
                  </td>
                  <td className="px-4 py-3">{run.articlesFound}</td>
                  <td className="px-4 py-3">{run.articlesSaved}</td>
                  <td className="px-4 py-3">{run.articlesRejected}</td>
                </tr>
              ))}
              {recentRuns.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-zinc-500">
                    No extraction runs yet.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
