import { z } from "zod";

const checkbox = z.preprocess(
  (value) => value === "on" || value === "true" || value === true,
  z.boolean(),
);

const optionalUrl = z
  .string()
  .trim()
  .optional()
  .transform((value) => value || undefined)
  .pipe(z.string().url().optional());

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(8),
});

export const newsSourceSchema = z.object({
  name: z.string().trim().min(2).max(120),
  url: z.string().trim().url(),
  rssFeedUrl: optionalUrl,
  category: z.string().trim().min(2).max(80),
  countryMarket: z.string().trim().min(2).max(80),
  active: checkbox.default(true),
  notes: z.string().trim().max(1000).optional(),
});

export const subscriberSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(180),
  interestType: z.enum([
    "short-term rentals",
    "long-term rentals",
    "regulations",
    "investment",
    "property management",
    "all",
  ]),
  marketLocation: z.string().trim().max(120).optional(),
  consent: checkbox.refine(Boolean, "Consent is required."),
});

export const summaryEditSchema = z.object({
  headline: z.string().trim().min(4).max(180),
  summary: z.string().trim().min(20).max(1200),
  whyThisMatters: z.string().trim().min(12).max(500),
  emailMessage: z.string().trim().min(20).max(1200),
  tags: z
    .string()
    .trim()
    .transform((value) =>
      value
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean)
        .slice(0, 12),
    ),
});

export const newsletterGenerateSchema = z.object({
  summaryIds: z
    .array(z.string().min(1))
    .min(1, "Select at least one approved summary.")
    .max(5, "Select up to five summaries."),
});
