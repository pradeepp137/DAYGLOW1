"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function Error({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="grid min-h-screen place-items-center px-6 text-center">
      <div>
        <p className="text-5xl font-extrabold text-red-400">Error</p>
        <h2 className="mt-4 text-2xl font-extrabold tracking-tight">
          Something went wrong
        </h2>
        <p className="mt-2 text-sm font-semibold text-neutral-500">
          {error.message || "An unexpected error occurred."}
        </p>
        <div className="mt-6">
          <Button onClick={reset}>Try again</Button>
        </div>
      </div>
    </main>
  );
}
