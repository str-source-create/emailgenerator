"use server";

import { revalidatePath } from "next/cache";

import {
  ArticleStatus,
  SummaryStatus,
} from "@/generated/prisma/client";
import { generateArticleSummary } from "@/lib/ai/summarizer";
import { requireAdminUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { summaryEditSchema } from "@/lib/validators";

export type SummaryFormState = {
  message?: string;
  errors?: Record<string, string[]>;
};

export async function updateSummaryAction(
  summaryId: string,
  _state: SummaryFormState,
  formData: FormData,
): Promise<SummaryFormState> {
  await requireAdminUser();
  const parsed = summaryEditSchema.safeParse({
    headline: formData.get("headline"),
    summary: formData.get("summary"),
    whyThisMatters: formData.get("whyThisMatters"),
    emailMessage: formData.get("emailMessage"),
    tags: formData.get("tags"),
  });

  if (!parsed.success) {
    return {
      message: "Please fix the summary fields.",
      errors: parsed.error.flatten().fieldErrors,
    };
  }

  const updated = await prisma.articleSummary.update({
    where: { id: summaryId },
    data: parsed.data,
  });

  revalidatePath(`/admin/articles/${updated.articleId}`);
  return { message: "Summary saved." };
}

export async function approveSummaryAction(formData: FormData) {
  const user = await requireAdminUser();
  const summaryId = String(formData.get("summaryId") || "");

  if (!summaryId) {
    return;
  }

  const summary = await prisma.articleSummary.update({
    where: { id: summaryId },
    data: {
      status: SummaryStatus.APPROVED,
      approvedByAdmin: true,
      approvedById: user.id,
      approvedAt: new Date(),
    },
  });

  await prisma.article.update({
    where: { id: summary.articleId },
    data: { status: ArticleStatus.APPROVED },
  });

  revalidatePath("/admin/articles");
  revalidatePath(`/admin/articles/${summary.articleId}`);
}

export async function rejectArticleAction(formData: FormData) {
  await requireAdminUser();
  const articleId = String(formData.get("articleId") || "");
  const rejectionReason =
    String(formData.get("rejectionReason") || "").trim() ||
    "Rejected by admin.";

  if (!articleId) {
    return;
  }

  await prisma.article.update({
    where: { id: articleId },
    data: {
      status: ArticleStatus.REJECTED,
      rejectionReason,
      summaries: {
        updateMany: {
          where: {},
          data: { status: SummaryStatus.REJECTED, approvedByAdmin: false },
        },
      },
    },
  });

  revalidatePath("/admin/articles");
  revalidatePath(`/admin/articles/${articleId}`);
}

export async function regenerateSummaryAction(formData: FormData) {
  await requireAdminUser();
  const articleId = String(formData.get("articleId") || "");

  if (!articleId) {
    return;
  }

  const article = await prisma.article.findUnique({
    where: { id: articleId },
    include: { source: true, summaries: { orderBy: { version: "desc" }, take: 1 } },
  });

  if (!article) {
    return;
  }

  const version = (article.summaries[0]?.version || 0) + 1;
  const summary = await generateArticleSummary({
    title: article.title,
    sourceName: article.source.name,
    originalUrl: article.canonicalUrl,
    text: article.excerpt || article.title,
    excerpt: article.excerpt,
    tags: article.tags,
    category: article.relevanceCategory,
  });

  await prisma.articleSummary.create({
    data: {
      articleId: article.id,
      version,
      headline: summary.headline,
      summary: summary.summary,
      whyThisMatters: summary.whyThisMatters,
      emailMessage: summary.emailMessage,
      tags: summary.tags,
      sourceAttribution: article.source.name,
      originalUrl: article.canonicalUrl,
      aiModelUsed: summary.aiModelUsed,
    },
  });

  await prisma.article.update({
    where: { id: article.id },
    data: { status: ArticleStatus.PENDING_REVIEW },
  });

  revalidatePath("/admin/articles");
  revalidatePath(`/admin/articles/${article.id}`);
}
