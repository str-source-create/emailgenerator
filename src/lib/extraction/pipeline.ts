import Parser from "rss-parser";

import {
  ArticleStatus,
  ExtractionStatus,
  ExtractionTrigger,
  SourceStatus,
  SummaryStatus,
  type NewsSource,
} from "@/generated/prisma/client";
import { generateArticleSummary } from "@/lib/ai/summarizer";
import { prisma } from "@/lib/db";
import { classifyArticle } from "@/lib/extraction/classifier";
import {
  canFetchUrl,
  discoverArticleLinks,
  fetchWithRetry,
  parseArticleHtml,
} from "@/lib/extraction/fetch";
import { compactWhitespace, trimToWords } from "@/lib/text";
import { contentHash, normalizeUrl, titleSimilarity } from "@/lib/url";

type ExtractionCandidate = {
  title: string;
  sourceUrl: string;
  canonicalUrl?: string;
  author?: string;
  publishedAt?: Date;
  excerpt?: string;
  text?: string;
};

type RunOptions = {
  sourceId?: string;
  trigger?: keyof typeof ExtractionTrigger;
  userId?: string;
};

const parser = new Parser();

export async function runExtraction(options: RunOptions = {}) {
  const sources = options.sourceId
    ? await prisma.newsSource.findMany({ where: { id: options.sourceId } })
    : await prisma.newsSource.findMany({
        where: { active: true, status: { not: SourceStatus.PAUSED } },
        orderBy: { name: "asc" },
      });

  const run = await prisma.extractionRun.create({
    data: {
      sourceId: options.sourceId,
      status: ExtractionStatus.RUNNING,
      trigger: options.trigger ?? ExtractionTrigger.MANUAL,
      createdById: options.userId,
      errors: [],
      logs: [],
    },
  });

  const logs: string[] = [];
  const errors: string[] = [];
  let articlesFound = 0;
  let articlesSaved = 0;
  let articlesRejected = 0;

  for (const source of sources) {
    try {
      logs.push(`Starting ${source.name}`);
      const candidates = await collectCandidates(source);
      articlesFound += candidates.length;
      logs.push(`Found ${candidates.length} candidates for ${source.name}`);

      for (const candidate of candidates) {
        const result = await saveRelevantCandidate(source, candidate);
        articlesSaved += result.saved ? 1 : 0;
        articlesRejected += result.rejected ? 1 : 0;

        if (result.message) {
          logs.push(result.message);
        }
      }

      await prisma.newsSource.update({
        where: { id: source.id },
        data: {
          status: SourceStatus.ACTIVE,
          lastFetchedAt: new Date(),
        },
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown extraction error";
      errors.push(`${source.name}: ${message}`);
      await prisma.newsSource.update({
        where: { id: source.id },
        data: { status: SourceStatus.ERROR },
      });
    }
  }

  const status =
    errors.length === 0
      ? ExtractionStatus.SUCCESS
      : articlesSaved > 0
        ? ExtractionStatus.PARTIAL_FAILED
        : ExtractionStatus.FAILED;

  return prisma.extractionRun.update({
    where: { id: run.id },
    data: {
      status,
      finishedAt: new Date(),
      articlesFound,
      articlesSaved,
      articlesRejected,
      errors,
      logs,
    },
  });
}

async function collectCandidates(source: NewsSource) {
  if (source.rssFeedUrl) {
    return collectFromRss(source);
  }

  return collectFromWebsite(source);
}

async function collectFromRss(source: NewsSource) {
  if (!source.rssFeedUrl) {
    return [];
  }

  if (!(await canFetchUrl(source.rssFeedUrl))) {
    throw new Error(`robots.txt disallows RSS feed ${source.rssFeedUrl}`);
  }

  const xml = await (await fetchWithRetry(source.rssFeedUrl)).text();
  const feed = await parser.parseString(xml);

  return feed.items
    .slice(0, 12)
    .map((item) => {
      const url = item.link || item.guid;
      const publishedAt = item.isoDate || item.pubDate;

      if (!url || !item.title) {
        return null;
      }

      return {
        title: compactWhitespace(item.title),
        sourceUrl: url,
        publishedAt: publishedAt ? new Date(publishedAt) : undefined,
        excerpt: compactWhitespace(item.contentSnippet || item.summary || ""),
        text: compactWhitespace(
          item.contentSnippet || item.summary || item.content || "",
        ),
      } satisfies ExtractionCandidate;
    })
    .filter(Boolean) as ExtractionCandidate[];
}

async function collectFromWebsite(source: NewsSource) {
  if (!(await canFetchUrl(source.url))) {
    throw new Error(`robots.txt disallows source page ${source.url}`);
  }

  const html = await (await fetchWithRetry(source.url)).text();
  return discoverArticleLinks(html, source.url).map((link) => ({
    title: link.title,
    sourceUrl: link.url,
  })) satisfies ExtractionCandidate[];
}

async function enrichCandidate(candidate: ExtractionCandidate) {
  if (!(await canFetchUrl(candidate.sourceUrl))) {
    return candidate;
  }

  const html = await (await fetchWithRetry(candidate.sourceUrl)).text();
  const parsed = parseArticleHtml(html, candidate.sourceUrl);

  return {
    ...candidate,
    title: parsed.title || candidate.title,
    author: parsed.author || candidate.author,
    canonicalUrl: parsed.canonicalUrl || candidate.canonicalUrl,
    publishedAt: parsed.publishedAt || candidate.publishedAt,
    excerpt: parsed.excerpt || candidate.excerpt,
    text: parsed.text || candidate.text,
  } satisfies ExtractionCandidate;
}

async function saveRelevantCandidate(
  source: NewsSource,
  rawCandidate: ExtractionCandidate,
) {
  const candidate = await enrichCandidate(rawCandidate);
  const canonicalUrl = candidate.canonicalUrl || candidate.sourceUrl;
  const normalizedUrl = normalizeUrl(canonicalUrl);
  const articleText = compactWhitespace(candidate.text || candidate.excerpt || "");

  const existing = await prisma.article.findFirst({
    where: {
      OR: [{ canonicalUrl }, { normalizedUrl }, { sourceUrl: candidate.sourceUrl }],
    },
    select: { id: true },
  });

  if (existing || (await hasSimilarTitle(source.id, candidate))) {
    return {
      saved: false,
      rejected: false,
      message: `Skipped duplicate: ${candidate.title}`,
    };
  }

  const classification = classifyArticle({
    title: candidate.title,
    excerpt: candidate.excerpt,
    text: articleText,
  });

  if (!classification.relevant) {
    return {
      saved: false,
      rejected: true,
      message: `Rejected unrelated article: ${candidate.title}`,
    };
  }

  const article = await prisma.article.create({
    data: {
      sourceId: source.id,
      title: candidate.title,
      author: candidate.author,
      sourceUrl: candidate.sourceUrl,
      canonicalUrl,
      normalizedUrl,
      publishedAt: candidate.publishedAt,
      excerpt: trimToWords(candidate.excerpt || articleText || candidate.title, 60),
      contentHash: articleText ? contentHash(articleText) : null,
      relevanceScore: classification.score,
      relevanceCategory: classification.category,
      tags: classification.tags,
      status: ArticleStatus.PENDING_SUMMARY,
    },
  });

  const summary = await generateArticleSummary({
    title: article.title,
    sourceName: source.name,
    originalUrl: article.canonicalUrl,
    text: articleText || article.excerpt || article.title,
    excerpt: article.excerpt,
    tags: article.tags,
    category: article.relevanceCategory,
  });

  await prisma.articleSummary.create({
    data: {
      articleId: article.id,
      headline: summary.headline,
      summary: summary.summary,
      whyThisMatters: summary.whyThisMatters,
      emailMessage: summary.emailMessage,
      tags: summary.tags,
      sourceAttribution: source.name,
      originalUrl: article.canonicalUrl,
      aiModelUsed: summary.aiModelUsed,
      status: SummaryStatus.DRAFT,
    },
  });

  await prisma.article.update({
    where: { id: article.id },
    data: { status: ArticleStatus.PENDING_REVIEW },
  });

  return {
    saved: true,
    rejected: false,
    message: `Saved relevant article: ${candidate.title}`,
  };
}

async function hasSimilarTitle(sourceId: string, candidate: ExtractionCandidate) {
  const publishedAt = candidate.publishedAt;
  const dateWindow = publishedAt
    ? {
        gte: new Date(publishedAt.getTime() - 1000 * 60 * 60 * 24 * 3),
        lte: new Date(publishedAt.getTime() + 1000 * 60 * 60 * 24 * 3),
      }
    : undefined;

  const nearbyArticles = await prisma.article.findMany({
    where: {
      sourceId,
      ...(dateWindow ? { publishedAt: dateWindow } : {}),
    },
    select: { title: true },
    take: 50,
  });

  return nearbyArticles.some(
    (article) => titleSimilarity(article.title, candidate.title) >= 0.9,
  );
}
