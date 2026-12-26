"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useAuth } from "@clerk/nextjs";
import { CrownIcon } from "lucide-react";
import { formatDuration, intervalToDuration } from "date-fns";

import { Button } from "@/components/ui/button";

interface Props {
  points: number;
  msBeforeNext: number;
}

export const Usage = ({ points, msBeforeNext }: Props) => {
  const { has } = useAuth();
  const hasProAccess = has?.({ plan: "pro" });

  const resetTime = useMemo(() => {
    try {
      const formatted = formatDuration(
        intervalToDuration({
          start: new Date(),
          end: new Date(Date.now() + Math.max(0, msBeforeNext)),
        }),
        { format: ["months", "days", "hours", "minutes"] },
      );
      return formatted || "less than a minute";
    } catch (error) {
      console.error("Error formatting duration ", error);
      return "soon";
    }
  }, [msBeforeNext]);

  const creditLabel = points === 1 ? "credit" : "credits";

  return (
    <div className="rounded-t-xl bg-background border border-b-0 p-2.5">
      <div className="flex items-center gap-x-2">
        <div>
          <p className="text-sm tabular-nums">
            {points} {hasProAccess ? "" : "free "}
            {creditLabel} remaining
          </p>
          <p className="text-xs text-muted-foreground">
            Resets in {resetTime}
          </p>
        </div>
        {!hasProAccess && (
          <Button asChild size="sm" variant="tertiary" className="ml-auto">
            <Link href="/pricing">
              <CrownIcon aria-hidden="true" /> Upgrade
            </Link>
          </Button>
        )}
      </div>
    </div>
  );
};
