import * as cheerio from "cheerio";
import { htmlToText } from "html-to-text";
import robotsParser from "robots-parser";

import { rentalKeywords } from "@/lib/extraction/keywords";
import { compactWhitespace } from "@/lib/text";
import { sameOrigin, toAbsoluteUrl } from "@/lib/url";

const USER_AGENT = "RentalNewsExtractor/1.0 (+https://example.com)";
const robotsCache = new Map<string, ReturnType<typeof robotsParser> | null>();

export async function fetchWithRetry(
  url: string,
  init: RequestInit = {},
  retries = 2,
) {
  let lastError: unknown;

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12_000);

    try {
      const response = await fetch(url, {
        ...init,
        signal: controller.signal,
        headers: {
          "user-agent": USER_AGENT,
          accept:
            "text/html,application/xhtml+xml,application/xml,text/xml,application/rss+xml;q=0.9,*/*;q=0.8",
          ...init.headers,
        },
      });

      if (!response.ok) {
        throw new Error(`Fetch failed for ${url}: ${response.status}`);
      }

      return response;
    } catch (error) {
      lastError = error;
      if (attempt < retries) {
        await new Promise((resolve) => setTimeout(resolve, 400 * (attempt + 1)));
      }
    } finally {
      clearTimeout(timeout);
    }
  }

  throw lastError instanceof Error ? lastError : new Error(`Fetch failed: ${url}`);
}

export async function canFetchUrl(url: string) {
  const parsed = new URL(url);
  const origin = parsed.origin;

  if (!robotsCache.has(origin)) {
    try {
      const robotsResponse = await fetch(`${origin}/robots.txt`, {
        headers: { "user-agent": USER_AGENT },
        signal: AbortSignal.timeout(5_000),
      });

      if (!robotsResponse.ok) {
        robotsCache.set(origin, null);
      } else {
        robotsCache.set(
          origin,
          robotsParser(`${origin}/robots.txt`, await robotsResponse.text()),
        );
      }
    } catch {
      robotsCache.set(origin, null);
    }
  }

  const parser = robotsCache.get(origin);

  if (!parser) {
    return true;
  }

  return parser.isAllowed(url, USER_AGENT) !== false;
}

export type ParsedArticle = {
  title?: string;
  author?: string;
  canonicalUrl?: string;
  publishedAt?: Date;
  excerpt?: string;
  text: string;
};

export function parseArticleHtml(html: string, url: string): ParsedArticle {
  const $ = cheerio.load(html);
  const title =
    compactWhitespace(
      $("meta[property='og:title']").attr("content") ||
        $("meta[name='twitter:title']").attr("content") ||
        $("h1").first().text() ||
        $("title").text(),
    ) || undefined;
  const canonicalUrl = toAbsoluteUrl(
    $("link[rel='canonical']").attr("href") ||
      $("meta[property='og:url']").attr("content") ||
      url,
    url,
  );
  const author =
    compactWhitespace(
      $("meta[name='author']").attr("content") ||
        $("[rel='author']").first().text() ||
        "",
    ) || undefined;
  const publishedRaw =
    $("meta[property='article:published_time']").attr("content") ||
    $("meta[name='date']").attr("content") ||
    $("time[datetime]").first().attr("datetime");
  const publishedAt = publishedRaw ? new Date(publishedRaw) : undefined;
  const excerpt =
    compactWhitespace(
      $("meta[name='description']").attr("content") ||
        $("meta[property='og:description']").attr("content") ||
        "",
    ) || undefined;
  const articleHtml =
    $("article").first().html() ||
    $("main").first().html() ||
    $("body").first().html() ||
    html;
  const text = compactWhitespace(
    htmlToText(articleHtml, {
      wordwrap: false,
      selectors: [
        { selector: "script", format: "skip" },
        { selector: "style", format: "skip" },
        { selector: "nav", format: "skip" },
        { selector: "footer", format: "skip" },
        { selector: "img", format: "skip" },
      ],
    }),
  );

  return {
    title,
    author,
    canonicalUrl,
    publishedAt:
      publishedAt && !Number.isNaN(publishedAt.getTime()) ? publishedAt : undefined,
    excerpt,
    text,
  };
}

export function discoverArticleLinks(html: string, sourceUrl: string) {
  const $ = cheerio.load(html);
  const keywordPattern = new RegExp(rentalKeywords.join("|"), "i");
  const links = new Map<string, string>();

  $("a[href]").each((_, element) => {
    const label = compactWhitespace($(element).text());
    const href = $(element).attr("href");

    if (!href || label.length < 8) {
      return;
    }

    const absolute = toAbsoluteUrl(href, sourceUrl);

    if (!sameOrigin(absolute, sourceUrl)) {
      return;
    }

    const looksLikeArticle = /\/(news|article|blog|market|rental|housing|real-estate)/i.test(
      absolute,
    );

    if (keywordPattern.test(label) || looksLikeArticle) {
      links.set(absolute, label);
    }
  });

  return [...links.entries()].slice(0, 10).map(([url, title]) => ({ url, title }));
}
