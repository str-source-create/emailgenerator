import { runExtraction } from "@/lib/extraction/pipeline";

export async function GET(request: Request) {
  const configuredSecret = process.env.CRON_SECRET;
  const providedSecret =
    request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ||
    new URL(request.url).searchParams.get("secret");

  if (configuredSecret && providedSecret !== configuredSecret) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const run = await runExtraction({ trigger: "CRON" });

  return Response.json({
    id: run.id,
    status: run.status,
    articlesFound: run.articlesFound,
    articlesSaved: run.articlesSaved,
    articlesRejected: run.articlesRejected,
    errors: run.errors,
  });
}

export async function POST(request: Request) {
  return GET(request);
}
