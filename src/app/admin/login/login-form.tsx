"use client";

import { useActionState } from "react";
import { LockKeyhole } from "lucide-react";

import { FieldError } from "@/components/field-error";
import { SubmitButton } from "@/components/submit-button";
import { loginAction, type LoginState } from "@/app/admin/login/actions";

const initialState: LoginState = {};

export function LoginForm() {
  const [state, action] = useActionState(loginAction, initialState);

  return (
    <form action={action} className="grid gap-4">
      <label className="grid gap-1 text-sm font-medium text-zinc-800">
        Email
        <input
          name="email"
          type="email"
          className="h-11 rounded-md border border-zinc-300 px-3 text-sm outline-none focus:border-teal-700"
          autoComplete="email"
          required
        />
        <FieldError message={state.errors?.email} />
      </label>
      <label className="grid gap-1 text-sm font-medium text-zinc-800">
        Password
        <input
          name="password"
          type="password"
          className="h-11 rounded-md border border-zinc-300 px-3 text-sm outline-none focus:border-teal-700"
          autoComplete="current-password"
          required
        />
        <FieldError message={state.errors?.password} />
      </label>
      {state.message ? (
        <p className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {state.message}
        </p>
      ) : null}
      <SubmitButton pendingText="Signing in..." className="gap-2">
        <LockKeyhole size={16} /> Sign in
      </SubmitButton>
    </form>
  );
}
