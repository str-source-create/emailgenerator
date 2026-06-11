import { Download } from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { StatusPill } from "@/components/status-pill";
import { prisma } from "@/lib/db";

export default async function SubscribersPage() {
  const subscribers = await prisma.subscriber.findMany({
    orderBy: { createdAt: "desc" },
    take: 250,
  });

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-950">Subscribers</h1>
          <p className="mt-1 text-sm text-zinc-600">
            View public signups and export active leads for your email platform.
          </p>
        </div>
        <a
          href="/api/admin/subscribers/export"
          className="inline-flex h-10 items-center gap-2 rounded-md bg-teal-700 px-4 text-sm font-semibold text-white hover:bg-teal-800"
        >
          <Download size={16} /> Export CSV
        </a>
      </div>

      <section className="rounded-md border border-zinc-200 bg-white">
        {subscribers.length === 0 ? (
          <div className="p-4">
            <EmptyState
              title="No subscribers yet"
              description="Public signup form submissions will appear here."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-zinc-50 text-xs uppercase tracking-wide text-zinc-500">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Interest</th>
                  <th className="px-4 py-3">Market</th>
                  <th className="px-4 py-3">Consent</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200">
                {subscribers.map((subscriber) => (
                  <tr key={subscriber.id}>
                    <td className="px-4 py-3 font-medium text-zinc-950">
                      {subscriber.name}
                    </td>
                    <td className="px-4 py-3 text-zinc-600">{subscriber.email}</td>
                    <td className="px-4 py-3">{subscriber.interestType}</td>
                    <td className="px-4 py-3 text-zinc-600">
                      {subscriber.marketLocation || "Any"}
                    </td>
                    <td className="px-4 py-3">
                      {subscriber.consent ? "Yes" : "No"}
                    </td>
                    <td className="px-4 py-3">
                      <StatusPill value={subscriber.status} />
                    </td>
                    <td className="px-4 py-3 text-zinc-600">
                      {subscriber.createdAt.toLocaleDateString()}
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
