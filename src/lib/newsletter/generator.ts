import {
  NewsletterStatus,
  SummaryStatus,
} from "@/generated/prisma/client";
import { prisma } from "@/lib/db";
import { appUrl } from "@/lib/env";
import { escapeHtml } from "@/lib/text";

export async function createNewsletterFromSummaries(
  summaryIds: string[],
  generatedById?: string,
) {
  const summaries = await prisma.articleSummary.findMany({
    where: {
      id: { in: summaryIds },
      status: SummaryStatus.APPROVED,
      approvedByAdmin: true,
    },
    include: {
      article: {
        include: { source: true },
      },
    },
  });

  const orderedSummaries = summaryIds
    .map((id) => summaries.find((summary) => summary.id === id))
    .filter((summary): summary is (typeof summaries)[number] => Boolean(summary))
    .slice(0, 5);

  if (orderedSummaries.length === 0) {
    throw new Error("No approved summaries were selected.");
  }

  const primaryTags = Array.from(
    new Set(orderedSummaries.flatMap((summary) => summary.tags)),
  ).slice(0, 3);
  const title = `Rental News Brief - ${new Date().toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })}`;
  const subjectOptions = [
    "Rental news clients should watch this week",
    `${primaryTags[0] || "Rental market"} updates for owners and investors`,
    "Short rental brief: regulation, market, and operator updates",
  ];
  const previewText =
    "A practical roundup of rental news, client-friendly context, and source links.";
  const opening =
    "Here are the rental industry updates worth a quick look this week, with practical context for owners, investors, and operators.";
  const closingCta =
    "Have questions about how these updates could affect your rental plans? Reply to this email and we can talk through the details.";

  const plainText = buildPlainText({
    subject: subjectOptions[0],
    previewText,
    opening,
    closingCta,
    items: orderedSummaries.map((summary) => ({
      headline: summary.headline,
      summary: summary.summary,
      whyThisMatters: summary.whyThisMatters,
      sourceName: summary.sourceAttribution,
      sourceUrl: summary.originalUrl,
    })),
  });
  const html = buildHtml({
    title,
    previewText,
    opening,
    closingCta,
    items: orderedSummaries.map((summary) => ({
      headline: summary.headline,
      summary: summary.summary,
      whyThisMatters: summary.whyThisMatters,
      sourceName: summary.sourceAttribution,
      sourceUrl: summary.originalUrl,
    })),
  });

  return prisma.newsletter.create({
    data: {
      title,
      status: NewsletterStatus.GENERATED,
      subjectOptions,
      selectedSubject: subjectOptions[0],
      previewText,
      opening,
      closingCta,
      plainText,
      html,
      generatedById,
      items: {
        create: orderedSummaries.map((summary, index) => ({
          sortOrder: index + 1,
          articleId: summary.articleId,
          summaryId: summary.id,
          headline: summary.headline,
          summary: summary.summary,
          whyThisMatters: summary.whyThisMatters,
          sourceName: summary.article.source.name,
          sourceUrl: summary.originalUrl,
        })),
      },
    },
    include: { items: true },
  });
}

type NewsletterContent = {
  subject?: string;
  title?: string;
  previewText: string;
  opening: string;
  closingCta: string;
  items: {
    headline: string;
    summary: string;
    whyThisMatters: string;
    sourceName: string;
    sourceUrl: string;
  }[];
};

function buildPlainText(content: NewsletterContent) {
  return [
    content.subject,
    content.previewText,
    "",
    content.opening,
    "",
    ...content.items.flatMap((item, index) => [
      `${index + 1}. ${item.headline}`,
      item.summary,
      `Why this matters: ${item.whyThisMatters}`,
      `Source: ${item.sourceName} - ${item.sourceUrl}`,
      "",
    ]),
    content.closingCta,
    "",
    `Manage preferences: ${appUrl()}/subscribe`,
  ]
    .filter((line) => line !== undefined)
    .join("\n");
}

function buildHtml(content: NewsletterContent) {
  const items = content.items
    .map(
      (item) => `
        <tr>
          <td style="padding: 20px 0; border-top: 1px solid #e5e7eb;">
            <h2 style="font-size: 18px; line-height: 1.35; margin: 0 0 8px; color: #111827;">${escapeHtml(item.headline)}</h2>
            <p style="margin: 0 0 10px; color: #374151; line-height: 1.6;">${escapeHtml(item.summary)}</p>
            <p style="margin: 0 0 10px; color: #4b5563; line-height: 1.6;"><strong>Why this matters:</strong> ${escapeHtml(item.whyThisMatters)}</p>
            <p style="margin: 0;"><a href="${escapeHtml(item.sourceUrl)}" style="color: #0f766e;">Read the original at ${escapeHtml(item.sourceName)}</a></p>
          </td>
        </tr>`,
    )
    .join("");

  return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${escapeHtml(content.title || "Rental News Brief")}</title>
  </head>
  <body style="margin: 0; padding: 0; background: #f8fafc; font-family: Arial, sans-serif;">
    <div style="display: none; max-height: 0; overflow: hidden;">${escapeHtml(content.previewText)}</div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background: #f8fafc;">
      <tr>
        <td align="center" style="padding: 32px 16px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 640px; background: #ffffff; border: 1px solid #e5e7eb;">
            <tr>
              <td style="padding: 28px;">
                <p style="margin: 0 0 16px; color: #374151; line-height: 1.6;">${escapeHtml(content.opening)}</p>
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0">${items}</table>
                <p style="margin: 20px 0 0; color: #374151; line-height: 1.6;">${escapeHtml(content.closingCta)}</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}
