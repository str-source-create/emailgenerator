"use client";

import { useActionState } from "react";

import {
  subscribeAction,
  type SubscriberFormState,
} from "@/app/actions/subscribers";
import { FieldError } from "@/components/field-error";
import { SubmitButton } from "@/components/submit-button";

const initialState: SubscriberFormState = {};

export function SubscriberForm() {
  const [state, action] = useActionState(subscribeAction, initialState);

  return (
    <form action={action} className="grid gap-4">
      <div className="grid gap-2 sm:grid-cols-2">
        <label className="grid gap-1 text-sm font-medium text-zinc-800">
          Name
          <input
            name="name"
            className="h-11 rounded-md border border-zinc-300 px-3 text-sm outline-none focus:border-teal-700"
            autoComplete="name"
            required
          />
          <FieldError message={state.errors?.name} />
        </label>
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
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <label className="grid gap-1 text-sm font-medium text-zinc-800">
          Interest
          <select
            name="interestType"
            className="h-11 rounded-md border border-zinc-300 bg-white px-3 text-sm outline-none focus:border-teal-700"
            defaultValue="all"
          >
            <option value="all">All rental news</option>
            <option value="short-term rentals">Short-term rentals</option>
            <option value="long-term rentals">Long-term rentals</option>
            <option value="regulations">Regulations</option>
            <option value="investment">Investment</option>
            <option value="property management">Property management</option>
          </select>
          <FieldError message={state.errors?.interestType} />
        </label>
        <label className="grid gap-1 text-sm font-medium text-zinc-800">
          Market
          <input
            name="marketLocation"
            className="h-11 rounded-md border border-zinc-300 px-3 text-sm outline-none focus:border-teal-700"
            placeholder="City, state, or country"
          />
          <FieldError message={state.errors?.marketLocation} />
        </label>
      </div>
      <label className="flex gap-3 text-sm leading-6 text-zinc-700">
        <input
          name="consent"
          type="checkbox"
          className="mt-1 h-4 w-4 rounded border-zinc-300 text-teal-700"
          required
        />
        I agree to receive rental news emails and understand I can unsubscribe.
      </label>
      <FieldError message={state.errors?.consent} />
      <div className="flex flex-wrap items-center gap-3">
        <SubmitButton pendingText="Subscribing...">Subscribe</SubmitButton>
        {state.message ? (
          <p
            className={`text-sm ${state.ok ? "text-emerald-700" : "text-rose-700"}`}
          >
            {state.message}
          </p>
        ) : null}
      </div>
    </form>
  );
}
