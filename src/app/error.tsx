"use client";

import Link from "next/link";
import { AlertTriangleIcon, RefreshCcwIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

const ErrorPage = ({ reset }: ErrorPageProps) => {
  return (
    <main className="min-h-screen flex items-center justify-center p-6 bg-background">
      <div className="max-w-md w-full rounded-xl border bg-card p-6 text-center space-y-4">
        <div className="mx-auto size-11 rounded-full bg-destructive/10 text-destructive flex items-center justify-center">
          <AlertTriangleIcon className="size-5" aria-hidden="true" />
        </div>
        <div className="space-y-1">
          <h1 className="text-lg font-semibold">Something went wrong</h1>
          <p className="text-sm text-muted-foreground">
            An unexpected error interrupted this page. You can try again or
            return to the dashboard.
          </p>
        </div>
        <div className="flex items-center justify-center gap-2 pt-2">
          <Button onClick={reset} size="sm">
            <RefreshCcwIcon className="size-4" aria-hidden="true" />
            Try again
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href="/">Back to Home</Link>
          </Button>
        </div>
      </div>
    </main>
  );
};

export default ErrorPage;
