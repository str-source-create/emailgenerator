"use server";

import { redirect } from "next/navigation";

import { requireAdminUser } from "@/lib/auth";
import { createNewsletterFromSummaries } from "@/lib/newsletter/generator";
import { newsletterGenerateSchema } from "@/lib/validators";

export type NewsletterFormState = {
  message?: string;
  errors?: Record<string, string[]>;
};

export async function generateNewsletterAction(
  _state: NewsletterFormState,
  formData: FormData,
): Promise<NewsletterFormState> {
  const user = await requireAdminUser();
  const summaryIds = formData.getAll("summaryIds").map(String);
  const parsed = newsletterGenerateSchema.safeParse({ summaryIds });

  if (!parsed.success) {
    return {
      message: "Select between one and five approved summaries.",
      errors: parsed.error.flatten().fieldErrors,
    };
  }

  const newsletter = await createNewsletterFromSummaries(
    parsed.data.summaryIds,
    user.id,
  );

  redirect(`/admin/newsletter/${newsletter.id}`);
}
