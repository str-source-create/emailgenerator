import Link from "next/link";
import { notFound } from "next/navigation";

import { SourceForm } from "@/app/admin/(dashboard)/sources/source-form";
import { prisma } from "@/lib/db";

export default async function EditSourcePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const source = await prisma.newsSource.findUnique({ where: { id } });

  if (!source) {
    notFound();
  }

  return (
    <div className="grid max-w-3xl gap-6">
      <div>
        <Link
          href="/admin/sources"
          className="text-sm font-medium text-teal-700 hover:text-teal-900"
        >
          Back to sources
        </Link>
        <h1 className="mt-3 text-2xl font-semibold text-zinc-950">
          Edit {source.name}
        </h1>
        <p className="mt-1 text-sm text-zinc-600">
          Keep RSS feed URLs current whenever possible for more reliable
          extraction.
        </p>
      </div>
      <section className="rounded-md border border-zinc-200 bg-white p-4">
        <SourceForm source={source} />
      </section>
    </div>
  );
}
