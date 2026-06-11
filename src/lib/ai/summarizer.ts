import OpenAI from "openai";
import { z } from "zod";

import { optionalEnv } from "@/lib/env";
import { trimToWords, uniqueStrings } from "@/lib/text";

export type SummaryInput = {
  title: string;
  sourceName: string;
  originalUrl: string;
  text: string;
  excerpt?: string | null;
  tags: string[];
  category?: string | null;
};

const summaryOutputSchema = z.object({
  headline: z.string().min(4),
  summary: z.string().min(20),
  whyThisMatters: z.string().min(12),
  emailMessage: z.string().min(20),
  tags: z.array(z.string()).default([]),
});

export type GeneratedSummary = z.infer<typeof summaryOutputSchema> & {
  aiModelUsed: string;
};

export async function generateArticleSummary(input: SummaryInput) {
  const apiKey = optionalEnv("OPENAI_API_KEY");

  if (!apiKey) {
    return localSummary(input);
  }

  const model = optionalEnv("OPENAI_MODEL", "gpt-4.1-mini");
  const client = new OpenAI({ apiKey });

  try {
    const response = await client.responses.create({
      model,
      instructions:
        "You summarize rental industry news for property owners, investors, and clients. Write in original words, avoid hype, and do not copy article text.",
      input: JSON.stringify({
        title: input.title,
        source: input.sourceName,
        category: input.category,
        tags: input.tags,
        excerpt: input.excerpt,
        articleText: trimToWords(input.text, 1200),
      }),
      text: {
        format: {
          type: "json_schema",
          name: "rental_news_summary",
          strict: true,
          schema: {
            type: "object",
            additionalProperties: false,
            required: [
              "headline",
              "summary",
              "whyThisMatters",
              "emailMessage",
              "tags",
            ],
            properties: {
              headline: { type: "string" },
              summary: {
                type: "string",
                description: "A short 2-4 sentence client-friendly summary.",
              },
              whyThisMatters: { type: "string" },
              emailMessage: { type: "string" },
              tags: {
                type: "array",
                items: { type: "string" },
              },
            },
          },
        },
      },
    });

    const parsed = summaryOutputSchema.parse(JSON.parse(response.output_text));
    return {
      ...parsed,
      tags: uniqueStrings(parsed.tags.concat(input.tags)).slice(0, 10),
      aiModelUsed: model,
    } satisfies GeneratedSummary;
  } catch {
    return localSummary(input);
  }
}

function localSummary(input: SummaryInput): GeneratedSummary {
  const category = input.category || "rental market";
  const tags = uniqueStrings(input.tags.length ? input.tags : [category]).slice(0, 8);
  const tagPhrase = tags.slice(0, 3).join(", ");

  return {
    headline: input.title,
    summary: `${input.sourceName} reported a development connected to ${category}. The item is relevant for rental operators and investors because it touches on ${tagPhrase || "market conditions"} that may influence planning, compliance, or client conversations.`,
    whyThisMatters: `This matters because ${category} updates can affect pricing, operations, regulation, or investment decisions.`,
    emailMessage: `A recent ${input.sourceName} article highlights ${category} news worth watching. It may be useful for clients who are tracking ${tagPhrase || "rental market"} changes in their target markets.`,
    tags,
    aiModelUsed: "local-rule-based-v1",
  };
}
