"use client";

import { useActionState } from "react";

import {
  generateNewsletterAction,
  type NewsletterFormState,
} from "@/app/admin/(dashboard)/newsletter/actions";
import { SubmitButton } from "@/components/submit-button";

type NewsletterFormProps = {
  summaries: {
    id: string;
    headline: string;
    summary: string;
    source: string;
    publishedAt?: string;
  }[];
};

const initialState: NewsletterFormState = {};

export function NewsletterForm({ summaries }: NewsletterFormProps) {
  const [state, action] = useActionState(generateNewsletterAction, initialState);

  return (
    <form action={action} className="grid gap-4">
      {state.message ? (
        <p className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {state.message}
        </p>
      ) : null}
      <div className="grid gap-3">
        {summaries.map((summary) => (
          <label
            key={summary.id}
            className="grid cursor-pointer grid-cols-[auto_1fr] gap-3 rounded-md border border-zinc-200 bg-white p-4 hover:border-teal-300"
          >
            <input
              type="checkbox"
              name="summaryIds"
              value={summary.id}
              className="mt-1 h-4 w-4 rounded border-zinc-300"
            />
            <span>
              <span className="block font-medium text-zinc-950">
                {summary.headline}
              </span>
              <span className="mt-1 block text-sm leading-6 text-zinc-600">
                {summary.summary}
              </span>
              <span className="mt-2 block text-xs font-medium text-zinc-500">
                {summary.source}
                {summary.publishedAt ? ` · ${summary.publishedAt}` : ""}
              </span>
            </span>
          </label>
        ))}
      </div>
      {state.errors?.summaryIds ? (
        <p className="text-sm text-rose-700">{state.errors.summaryIds.join(" ")}</p>
      ) : null}
      <SubmitButton pendingText="Generating newsletter...">
        Generate newsletter
      </SubmitButton>
    </form>
  );
}
