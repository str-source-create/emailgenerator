"use server";

import { redirect } from "next/navigation";

import { createAdminSession, verifyAdminCredentials } from "@/lib/auth";
import { databaseSetupMessage, isDatabaseSetupError } from "@/lib/db";
import { isMissingRequiredEnvError, missingEnvMessage } from "@/lib/env";
import { loginSchema } from "@/lib/validators";

export type LoginState = {
  message?: string;
  errors?: Record<string, string[]>;
};

export async function loginAction(
  _state: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      message: "Please enter a valid email and password.",
      errors: parsed.error.flatten().fieldErrors,
    };
  }

  let user;

  try {
    user = await verifyAdminCredentials(parsed.data.email, parsed.data.password);
  } catch (error) {
    if (isDatabaseSetupError(error)) {
      return { message: databaseSetupMessage(error) };
    }

    throw error;
  }

  if (!user) {
    return { message: "Invalid admin credentials." };
  }

  try {
    await createAdminSession({
      id: user.id,
      email: user.email,
      role: user.role,
    });
  } catch (error) {
    if (isMissingRequiredEnvError(error, "AUTH_SECRET")) {
      return { message: missingEnvMessage("AUTH_SECRET") };
    }

    throw error;
  }

  redirect("/admin");
}
