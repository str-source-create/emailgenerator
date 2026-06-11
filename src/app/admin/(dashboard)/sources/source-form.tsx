"use client";

import { useActionState } from "react";

import { FieldError } from "@/components/field-error";
import { SubmitButton } from "@/components/submit-button";
import {
  createSourceAction,
  updateSourceAction,
  type SourceFormState,
} from "@/app/admin/(dashboard)/sources/actions";

type SourceFormProps = {
  source?: {
    id: string;
    name: string;
    url: string;
    rssFeedUrl: string | null;
    category: string;
    countryMarket: string;
    active: boolean;
    notes: string | null;
  };
};

const initialState: SourceFormState = {};

export function SourceForm({ source }: SourceFormProps) {
  const actionFn = source
    ? updateSourceAction.bind(null, source.id)
    : createSourceAction;
  const [state, action] = useActionState(actionFn, initialState);

  return (
    <form action={action} className="grid gap-4">
      <div className="grid gap-4 md:grid-cols-2">
        <label className="grid gap-1 text-sm font-medium text-zinc-800">
          Website name
          <input
            name="name"
            defaultValue={source?.name}
            className="h-10 rounded-md border border-zinc-300 px-3 text-sm outline-none focus:border-teal-700"
            required
          />
          <FieldError message={state.errors?.name} />
        </label>
        <label className="grid gap-1 text-sm font-medium text-zinc-800">
          Category
          <input
            name="category"
            defaultValue={source?.category}
            className="h-10 rounded-md border border-zinc-300 px-3 text-sm outline-none focus:border-teal-700"
            required
          />
          <FieldError message={state.errors?.category} />
        </label>
      </div>
      <label className="grid gap-1 text-sm font-medium text-zinc-800">
        Website URL
        <input
          name="url"
          type="url"
          defaultValue={source?.url}
          className="h-10 rounded-md border border-zinc-300 px-3 text-sm outline-none focus:border-teal-700"
          required
        />
        <FieldError message={state.errors?.url} />
      </label>
      <label className="grid gap-1 text-sm font-medium text-zinc-800">
        RSS feed URL
        <input
          name="rssFeedUrl"
          type="url"
          defaultValue={source?.rssFeedUrl || ""}
          className="h-10 rounded-md border border-zinc-300 px-3 text-sm outline-none focus:border-teal-700"
        />
        <FieldError message={state.errors?.rssFeedUrl} />
      </label>
      <div className="grid gap-4 md:grid-cols-[1fr_auto]">
        <label className="grid gap-1 text-sm font-medium text-zinc-800">
          Country or market
          <input
            name="countryMarket"
            defaultValue={source?.countryMarket}
            className="h-10 rounded-md border border-zinc-300 px-3 text-sm outline-none focus:border-teal-700"
            required
          />
          <FieldError message={state.errors?.countryMarket} />
        </label>
        <label className="flex items-center gap-2 self-end pb-2 text-sm font-medium text-zinc-800">
          <input
            name="active"
            type="checkbox"
            defaultChecked={source?.active ?? true}
            className="h-4 w-4 rounded border-zinc-300"
          />
          Active
        </label>
      </div>
      <label className="grid gap-1 text-sm font-medium text-zinc-800">
        Notes
        <textarea
          name="notes"
          defaultValue={source?.notes || ""}
          rows={3}
          className="rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-teal-700"
        />
        <FieldError message={state.errors?.notes} />
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <SubmitButton pendingText={source ? "Saving..." : "Adding..."}>
          {source ? "Save source" : "Add source"}
        </SubmitButton>
        {state.message ? (
          <p className="text-sm text-zinc-600">{state.message}</p>
        ) : null}
      </div>
    </form>
  );
}
