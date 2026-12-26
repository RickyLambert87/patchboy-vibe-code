"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useAuth } from "@clerk/nextjs";
import { formatDuration, intervalToDuration } from "date-fns";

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
    <div className="flex items-center justify-between gap-2 pb-2 font-mono text-[11px] text-[#858C80]">
      <span className="tabular-nums truncate">
        <strong className="text-[#C8FF2E]">{points}</strong>{" "}
        {hasProAccess ? "" : "free "}
        {creditLabel} left · resets in {resetTime}
      </span>
      {!hasProAccess && (
        <Link
          href="/pricing"
          className="text-[#FF8A65] font-bold uppercase tracking-wider hover:underline shrink-0"
        >
          Pro
        </Link>
      )}
    </div>
  );
};
