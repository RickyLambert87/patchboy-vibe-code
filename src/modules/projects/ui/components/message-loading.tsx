"use client";

import Image from "next/image";
import { useState, useEffect } from "react";

const LOADING_MESSAGES = [
  "Thinking...",
  "Preparing sandbox...",
  "Analysing your request...",
  "Building your application...",
  "Crafting components...",
  "Optimising layout...",
  "Adding final touches...",
  "Almost ready...",
] as const;

const ShimmerMessages = () => {
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentMessageIndex((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex items-center gap-2" role="status" aria-live="polite">
      <span className="text-base text-muted-foreground motion-safe:animate-pulse">
        {LOADING_MESSAGES[currentMessageIndex]}
      </span>
    </div>
  );
};

export const MessageLoading = () => {
  return (
    <div className="flex flex-col group px-2 pb-4">
      <div className="flex items-center gap-2 pl-2 mb-2">
        <Image
          src="/logo.svg"
          alt="Vibe"
          width={18}
          height={18}
          className="shrink-0"
        />
        <span className="text-sm font-medium">Vibe</span>
      </div>
      <div className="pl-8.5 flex flex-col gap-y-4">
        <ShimmerMessages />
      </div>
    </div>
  );
};
