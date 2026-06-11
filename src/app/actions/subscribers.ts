"use server";

import { headers } from "next/headers";

import { SubscriberStatus } from "@/generated/prisma/client";
import { databaseSetupMessage, isDatabaseSetupError, prisma } from "@/lib/db";
import { checkRateLimit } from "@/lib/rate-limit";
import { subscriberSchema } from "@/lib/validators";

export type SubscriberFormState = {
  ok?: boolean;
  message?: string;
  errors?: Record<string, string[]>;
};

export async function subscribeAction(
  _state: SubscriberFormState,
  formData: FormData,
): Promise<SubscriberFormState> {
  const headerStore = await headers();
  const ip =
    headerStore.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headerStore.get("x-real-ip") ||
    "local";
  const rateLimit = checkRateLimit(`subscribe:${ip}`, 6, 60_000);

  if (!rateLimit.allowed) {
    return {
      message: "Too many signup attempts. Please wait a minute and try again.",
    };
  }

  const parsed = subscriberSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    interestType: formData.get("interestType"),
    marketLocation: formData.get("marketLocation"),
    consent: formData.get("consent"),
  });

  if (!parsed.success) {
    return {
      message: "Please check the highlighted fields.",
      errors: parsed.error.flatten().fieldErrors,
    };
  }

  const data = parsed.data;

  try {
    await prisma.subscriber.upsert({
      where: { email: data.email.toLowerCase() },
      update: {
        name: data.name,
        interestType: data.interestType,
        marketLocation: data.marketLocation,
        consent: data.consent,
        status: SubscriberStatus.ACTIVE,
      },
      create: {
        name: data.name,
        email: data.email.toLowerCase(),
        interestType: data.interestType,
        marketLocation: data.marketLocation,
        consent: data.consent,
      },
    });
  } catch (error) {
    if (isDatabaseSetupError(error)) {
      return { message: databaseSetupMessage(error) };
    }

    throw error;
  }

  return {
    ok: true,
    message: "You are subscribed. We will send useful rental updates only.",
  };
}
