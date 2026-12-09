"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { signInWithGoogleAction } from "@/lib/actions/auth";
import { FormMessage } from "@/components/ui/form-message";

const initialState = {
  ok: true as const,
  data: null
};

export function GoogleSignInButton() {
  const [state, formAction, pending] = useActionState(
    signInWithGoogleAction,
    initialState
  );

  return (
    <div>
      <div
        className="my-5 flex items-center gap-4"
      >
        <span className="h-px flex-1 bg-dayglow-line" />
        <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">
          or
        </span>
        <span className="h-px flex-1 bg-dayglow-line" />
      </div>
      <FormMessage message={!state.ok ? state.error : null} />
      <form action={formAction}>
        <button
          type="submit"
          disabled={pending}
          className="flex w-full items-center justify-center gap-3 rounded-2xl border border-dayglow-line bg-white px-4 py-3 text-sm font-bold text-dayglow-ink transition hover:border-dayglow-yellow hover:bg-dayglow-yellow/10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-dayglow-yellow/30 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? (
            <Loader2 className="size-5 animate-spin" aria-hidden="true" />
          ) : (
            <svg
              className="size-5"
              viewBox="0 0 48 48"
              aria-hidden="true"
            >
              <path
                fill="#4285F4"
                d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.6c3.9-3.6 6.1-8.8 6.1-15Z"
              />
              <path
                fill="#34A853"
                d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.6-5.1c-1.8 1.2-4.1 1.9-6.9 1.9-5.3 0-9.8-3.6-11.4-8.5H5.8v5.3C9.2 39.4 16.1 44 24 44Z"
              />
              <path
                fill="#FBBC05"
                d="M12.6 27.4a12 12 0 0 1 0-7.1V15H5.8a20 20 0 0 0 0 17.7l6.8-5.3Z"
              />
              <path
                fill="#EA4335"
                d="M24 11.8c3 0 5.7 1 7.8 3.1l5.8-5.8C34.1 5.7 29.5 4 24 4 16.1 4 9.2 8.6 5.8 15l6.8 5.3c1.6-4.9 6.1-8.5 11.4-8.5Z"
              />
            </svg>
          )}
          {pending ? "Connecting to Google..." : "Continue with Google"}
        </button>
      </form>
    </div>
  );
}
