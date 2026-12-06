"use client";

import { useActionState } from "react";
import { loginAction, type ActionState } from "@/lib/actions";

export default function LoginForm() {
  const [state, formAction, pending] = useActionState<
    ActionState | undefined,
    FormData
  >(loginAction, undefined);

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <label className="flex flex-col gap-1.5 text-sm">
        Password
        <input
          type="password"
          name="password"
          autoFocus
          required
          className="rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 outline-none focus:border-zinc-500"
        />
      </label>
      {state?.error && (
        <p className="text-sm text-red-400">{state.error}</p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="mt-1 rounded-lg bg-emerald-500 px-4 py-2 font-medium text-zinc-950 transition-colors hover:bg-emerald-400 disabled:opacity-50"
      >
        {pending ? "Memeriksa…" : "Masuk"}
      </button>
    </form>
  );
}
