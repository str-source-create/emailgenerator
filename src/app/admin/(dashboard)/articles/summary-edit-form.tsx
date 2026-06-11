"use client";

import { useActionState } from "react";

import {
  updateSummaryAction,
  type SummaryFormState,
} from "@/app/admin/(dashboard)/articles/actions";
import { FieldError } from "@/components/field-error";
import { SubmitButton } from "@/components/submit-button";

type SummaryEditFormProps = {
  summary: {
    id: string;
    headline: string;
    summary: string;
    whyThisMatters: string;
    emailMessage: string;
    tags: string[];
  };
};

const initialState: SummaryFormState = {};

export function SummaryEditForm({ summary }: SummaryEditFormProps) {
  const [state, action] = useActionState(
    updateSummaryAction.bind(null, summary.id),
    initialState,
  );

  return (
    <form action={action} className="grid gap-4">
      <label className="grid gap-1 text-sm font-medium text-zinc-800">
        Client-friendly headline
        <input
          name="headline"
          defaultValue={summary.headline}
          className="h-10 rounded-md border border-zinc-300 px-3 text-sm outline-none focus:border-teal-700"
          required
        />
        <FieldError message={state.errors?.headline} />
      </label>
      <label className="grid gap-1 text-sm font-medium text-zinc-800">
        Summary
        <textarea
          name="summary"
          defaultValue={summary.summary}
          rows={5}
          className="rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-teal-700"
          required
        />
        <FieldError message={state.errors?.summary} />
      </label>
      <label className="grid gap-1 text-sm font-medium text-zinc-800">
        Why this matters
        <textarea
          name="whyThisMatters"
          defaultValue={summary.whyThisMatters}
          rows={3}
          className="rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-teal-700"
          required
        />
        <FieldError message={state.errors?.whyThisMatters} />
      </label>
      <label className="grid gap-1 text-sm font-medium text-zinc-800">
        Email-ready message
        <textarea
          name="emailMessage"
          defaultValue={summary.emailMessage}
          rows={4}
          className="rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-teal-700"
          required
        />
        <FieldError message={state.errors?.emailMessage} />
      </label>
      <label className="grid gap-1 text-sm font-medium text-zinc-800">
        Tags
        <input
          name="tags"
          defaultValue={summary.tags.join(", ")}
          className="h-10 rounded-md border border-zinc-300 px-3 text-sm outline-none focus:border-teal-700"
        />
        <FieldError message={state.errors?.tags} />
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <SubmitButton pendingText="Saving...">Save summary</SubmitButton>
        {state.message ? (
          <p className="text-sm text-zinc-600">{state.message}</p>
        ) : null}
      </div>
    </form>
  );
}
