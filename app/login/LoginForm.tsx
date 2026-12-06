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
      <label className="flex flex-col gap-1.5 text-xs text-zinc-400">
        Password
        <input
          type="password"
          name="password"
          autoFocus
          required
          className="h-12 rounded-xl border border-zinc-700/80 bg-zinc-800/60 px-3.5 text-sm text-zinc-100 outline-none transition-colors focus:border-emerald-500/60"
        />
      </label>
      {state?.error && (
        <p className="rounded-xl bg-red-500/10 px-3 py-2 text-sm text-red-400">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="h-12 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-bold text-zinc-950 shadow-lg shadow-emerald-500/20 transition-all hover:bg-emerald-400 active:scale-[0.99] disabled:opacity-50"
      >
        {pending ? "Memeriksa…" : "Masuk"}
      </button>
    </form>
  );
}
