const toneMap: Record<string, string> = {
  ACTIVE: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  APPROVED: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  SUCCESS: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  GENERATED: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  PENDING_REVIEW: "bg-amber-50 text-amber-700 ring-amber-200",
  PENDING_SUMMARY: "bg-sky-50 text-sky-700 ring-sky-200",
  DRAFT: "bg-sky-50 text-sky-700 ring-sky-200",
  PAUSED: "bg-zinc-100 text-zinc-700 ring-zinc-200",
  REJECTED: "bg-rose-50 text-rose-700 ring-rose-200",
  ERROR: "bg-rose-50 text-rose-700 ring-rose-200",
  FAILED: "bg-rose-50 text-rose-700 ring-rose-200",
  PARTIAL_FAILED: "bg-orange-50 text-orange-700 ring-orange-200",
};

export function StatusPill({ value }: { value: string }) {
  return (
    <span
      className={`inline-flex items-center rounded px-2 py-1 text-xs font-medium ring-1 ring-inset ${toneMap[value] || "bg-zinc-100 text-zinc-700 ring-zinc-200"}`}
    >
      {value.replaceAll("_", " ").toLowerCase()}
    </span>
  );
}
