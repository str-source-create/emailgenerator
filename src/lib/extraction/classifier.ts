import { categoryKeywords, rentalKeywords } from "@/lib/extraction/keywords";
import { compactWhitespace, uniqueStrings } from "@/lib/text";

export type ClassificationResult = {
  relevant: boolean;
  score: number;
  category: string | null;
  tags: string[];
  reason?: string;
};

export function classifyArticle(input: {
  title: string;
  excerpt?: string | null;
  text?: string | null;
}) {
  const haystack = compactWhitespace(
    `${input.title} ${input.excerpt ?? ""} ${input.text ?? ""}`,
  ).toLowerCase();

  const matchedKeywords = rentalKeywords.filter((keyword) =>
    haystack.includes(keyword),
  );

  const categoryScores = Object.entries(categoryKeywords).map(
    ([category, keywords]) => ({
      category,
      score: keywords.filter((keyword) => haystack.includes(keyword)).length,
    }),
  );

  const topCategory = categoryScores.sort((left, right) => right.score - left.score)[0];
  const titleBoost = matchedKeywords.some((keyword) =>
    input.title.toLowerCase().includes(keyword),
  )
    ? 0.25
    : 0;
  const score = Math.min(1, matchedKeywords.length * 0.18 + titleBoost);
  const relevant = score >= 0.25 || matchedKeywords.length >= 2;

  return {
    relevant,
    score,
    category: topCategory?.score ? topCategory.category : null,
    tags: uniqueStrings([
      ...(topCategory?.score ? [topCategory.category] : []),
      ...matchedKeywords.slice(0, 8),
    ]),
    reason: relevant
      ? undefined
      : "No rental-related keyword/category match met the relevance threshold.",
  } satisfies ClassificationResult;
}
