"use client";

import { useState, useEffect } from "react";

const SIGNAL_STEPS = [
  { code: "01", label: "Linking isolated E2B sandbox" },
  { code: "02", label: "Hydrating saved workspace files" },
  { code: "03", label: "Patching React 19 & Tailwind components" },
  { code: "04", label: "Verifying imports & hot reload" },
  { code: "05", label: "Compiling live HTTPS preview" },
] as const;

export const MessageLoading = () => {
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setStepIndex((prev) =>
        prev < SIGNAL_STEPS.length - 1 ? prev + 1 : prev,
      );
    }, 3500);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="px-3 pb-4" role="status" aria-live="polite">
      <div className="rounded-lg border border-[#3C423A] bg-[#0A0B0A] p-3.5 space-y-2">
        <div className="flex items-center justify-between gap-2 pb-1">
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#F2F4EE]">
            Signal Chain · Active Run
          </span>
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded font-mono text-[10px] font-bold uppercase bg-[#FF5C28]/15 text-[#FF8A65] border border-[#FF5C28]/35">
            <span
              className="size-1.5 rounded-full pb-led-busy motion-safe:animate-pulse"
              aria-hidden="true"
            />
            Patching
          </span>
        </div>

        <div className="space-y-1.5">
          {SIGNAL_STEPS.slice(0, stepIndex + 1).map((step, idx) => {
            const isCurrent = idx === stepIndex;
            return (
              <div
                key={step.code}
                className="flex items-center justify-between gap-2 pt-1.5 border-t border-[#1C1F1B] font-mono text-[11px]"
              >
                <span
                  className={
                    isCurrent
                      ? "text-[#F2F4EE] font-bold truncate"
                      : "text-[#B8BEB2] truncate"
                  }
                >
                  [{step.code}] {step.label}
                </span>
                <span
                  className={
                    isCurrent
                      ? "text-[#FF8A65] font-bold shrink-0"
                      : "text-[#86EFAC] shrink-0"
                  }
                >
                  {isCurrent ? "LIVE" : "OK"}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
