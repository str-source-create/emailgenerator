import { requireAdminUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET() {
  await requireAdminUser();
  const subscribers = await prisma.subscriber.findMany({
    where: { status: "ACTIVE" },
    orderBy: { createdAt: "desc" },
  });
  const header = [
    "name",
    "email",
    "interest_type",
    "market_location",
    "consent",
    "created_at",
  ];
  const rows = subscribers.map((subscriber) => [
    subscriber.name,
    subscriber.email,
    subscriber.interestType,
    subscriber.marketLocation || "",
    String(subscriber.consent),
    subscriber.createdAt.toISOString(),
  ]);
  const csv = [header, ...rows]
    .map((row) => row.map(csvEscape).join(","))
    .join("\n");

  return new Response(csv, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": 'attachment; filename="subscribers.csv"',
    },
  });
}

function csvEscape(value: string) {
  return `"${value.replaceAll('"', '""')}"`;
}
