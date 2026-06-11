"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { SourceStatus } from "@/generated/prisma/client";
import { requireAdminUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { runExtraction } from "@/lib/extraction/pipeline";
import { newsSourceSchema } from "@/lib/validators";

export type SourceFormState = {
  message?: string;
  errors?: Record<string, string[]>;
};

export async function createSourceAction(
  _state: SourceFormState,
  formData: FormData,
): Promise<SourceFormState> {
  await requireAdminUser();
  const parsed = newsSourceSchema.safeParse(sourceFormData(formData));

  if (!parsed.success) {
    return {
      message: "Please fix the source details.",
      errors: parsed.error.flatten().fieldErrors,
    };
  }

  await prisma.newsSource.create({
    data: {
      ...parsed.data,
      status: parsed.data.active ? SourceStatus.ACTIVE : SourceStatus.PAUSED,
    },
  });

  revalidatePath("/admin/sources");
  return { message: "Source added." };
}

export async function updateSourceAction(
  sourceId: string,
  _state: SourceFormState,
  formData: FormData,
): Promise<SourceFormState> {
  await requireAdminUser();
  const parsed = newsSourceSchema.safeParse(sourceFormData(formData));

  if (!parsed.success) {
    return {
      message: "Please fix the source details.",
      errors: parsed.error.flatten().fieldErrors,
    };
  }

  await prisma.newsSource.update({
    where: { id: sourceId },
    data: {
      ...parsed.data,
      status: parsed.data.active ? SourceStatus.ACTIVE : SourceStatus.PAUSED,
    },
  });

  revalidatePath("/admin/sources");
  revalidatePath(`/admin/sources/${sourceId}`);
  return { message: "Source updated." };
}

export async function deleteSourceAction(formData: FormData) {
  await requireAdminUser();
  const sourceId = String(formData.get("sourceId") || "");

  if (!sourceId) {
    return;
  }

  await prisma.newsSource.delete({ where: { id: sourceId } });
  revalidatePath("/admin/sources");
}

export async function runSourceExtractionAction(formData: FormData) {
  const user = await requireAdminUser();
  const sourceId = String(formData.get("sourceId") || "");

  if (!sourceId) {
    return;
  }

  await runExtraction({ sourceId, trigger: "MANUAL", userId: user.id });
  revalidatePath("/admin");
  revalidatePath("/admin/sources");
  revalidatePath("/admin/articles");
}

export async function runAllExtractionAction() {
  const user = await requireAdminUser();

  await runExtraction({ trigger: "MANUAL", userId: user.id });
  revalidatePath("/admin");
  revalidatePath("/admin/sources");
  revalidatePath("/admin/articles");
  redirect("/admin/articles");
}

function sourceFormData(formData: FormData) {
  return {
    name: formData.get("name"),
    url: formData.get("url"),
    rssFeedUrl: formData.get("rssFeedUrl"),
    category: formData.get("category"),
    countryMarket: formData.get("countryMarket"),
    active: formData.get("active") ?? "false",
    notes: formData.get("notes"),
  };
}
