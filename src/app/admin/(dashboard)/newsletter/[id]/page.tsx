import Link from "next/link";
import { notFound } from "next/navigation";

import { StatusPill } from "@/components/status-pill";
import { prisma } from "@/lib/db";

export default async function NewsletterDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const newsletter = await prisma.newsletter.findUnique({
    where: { id },
    include: { items: { orderBy: { sortOrder: "asc" } } },
  });

  if (!newsletter) {
    notFound();
  }

  return (
    <div className="grid gap-6">
      <div>
        <Link
          href="/admin/newsletter"
          className="text-sm font-medium text-teal-700 hover:text-teal-900"
        >
          Back to generator
        </Link>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-zinc-950">
              {newsletter.title}
            </h1>
            <p className="mt-1 text-sm text-zinc-600">
              Created {newsletter.createdAt.toLocaleString()}
            </p>
          </div>
          <StatusPill value={newsletter.status} />
        </div>
      </div>

      <section className="rounded-md border border-zinc-200 bg-white p-4">
        <h2 className="font-semibold text-zinc-950">Subject line options</h2>
        <ul className="mt-3 grid gap-2 text-sm text-zinc-700">
          {newsletter.subjectOptions.map((subject) => (
            <li key={subject} className="rounded border border-zinc-200 px-3 py-2">
              {subject}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-zinc-600">
          Preview text: {newsletter.previewText}
        </p>
      </section>

      <section className="rounded-md border border-zinc-200 bg-white p-4">
        <h2 className="font-semibold text-zinc-950">News items</h2>
        <div className="mt-4 grid gap-4">
          {newsletter.items.map((item) => (
            <article
              key={item.id}
              className="rounded-md border border-zinc-200 p-4"
            >
              <h3 className="font-semibold text-zinc-950">{item.headline}</h3>
              <p className="mt-2 text-sm leading-6 text-zinc-600">
                {item.summary}
              </p>
              <p className="mt-2 text-sm leading-6 text-zinc-700">
                <span className="font-semibold">Why this matters:</span>{" "}
                {item.whyThisMatters}
              </p>
              <a
                href={item.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex text-sm font-medium text-teal-700"
              >
                {item.sourceName}
              </a>
            </article>
          ))}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-md border border-zinc-200 bg-white p-4">
          <h2 className="font-semibold text-zinc-950">Plain text version</h2>
          <textarea
            readOnly
            value={newsletter.plainText}
            rows={20}
            className="mt-3 w-full rounded-md border border-zinc-300 p-3 font-mono text-xs leading-5 outline-none"
          />
        </div>
        <div className="rounded-md border border-zinc-200 bg-white p-4">
          <h2 className="font-semibold text-zinc-950">HTML email version</h2>
          <textarea
            readOnly
            value={newsletter.html}
            rows={20}
            className="mt-3 w-full rounded-md border border-zinc-300 p-3 font-mono text-xs leading-5 outline-none"
          />
        </div>
      </section>
    </div>
  );
}
