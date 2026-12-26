"use client";

import Link from "next/link";
import { AlertTriangleIcon, RefreshCcwIcon } from "lucide-react";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

const ErrorPage = ({ reset }: ErrorPageProps) => {
  return (
    <main className="min-h-screen flex items-center justify-center p-6 pb-chassis-grid">
      <div className="max-w-md w-full rounded-xl border border-[#3C423A] bg-[#1A1C19] p-6 text-center space-y-4">
        <div className="mx-auto size-11 rounded-lg bg-[#EF4444]/15 border border-[#EF4444]/30 text-[#FCA5A5] flex items-center justify-center">
          <AlertTriangleIcon className="size-5" aria-hidden="true" />
        </div>
        <div className="space-y-1">
          <p className="font-mono text-[11px] uppercase tracking-widest text-[#FCA5A5]">
            Signal Interrupted
          </p>
          <h1 className="text-lg font-bold text-[#F2F4EE]">
            Something went wrong
          </h1>
          <p className="text-sm text-[#B8BEB2]">
            An unexpected error interrupted this screen. Retry the view or jump
            back to the Deck.
          </p>
        </div>
        <div className="flex items-center justify-center gap-2 pt-2">
          <button
            type="button"
            onClick={reset}
            className="pb-key-acid min-h-10 px-4 rounded-lg font-mono text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2"
          >
            <RefreshCcwIcon className="size-3.5" aria-hidden="true" />
            Try again
          </button>
          <Link
            href="/"
            className="pb-key-chassis min-h-10 px-4 rounded-lg font-mono text-xs font-bold uppercase tracking-wider inline-flex items-center"
          >
            Back to Deck
          </Link>
        </div>
      </div>
    </main>
  );
};

export default ErrorPage;
