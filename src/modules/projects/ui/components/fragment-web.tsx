"use client";

import { toast } from "sonner";
import { useEffect, useRef, useState } from "react";
import {
  AlertTriangleIcon,
  ClockIcon,
  ExternalLinkIcon,
  RefreshCcwIcon,
} from "lucide-react";

import { Hint } from "@/components/hint";
import { isSafeSandboxUrl } from "@/lib/utils";
import { Fragment } from "@/generated/prisma";
import { Button } from "@/components/ui/button";

interface Props {
  data: Fragment;
}

export function FragmentWeb({ data }: Props) {
  const [copied, setCopied] = useState(false);
  const [fragmentKey, setFragmentKey] = useState(0);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const safeUrl = isSafeSandboxUrl(data.sandboxUrl);
  const isExpired = Boolean(
    data.sandboxExpiresAt &&
      new Date(data.sandboxExpiresAt).getTime() < Date.now(),
  );

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const onRefresh = () => {
    setFragmentKey((prev) => prev + 1);
  };

  const handleCopy = async () => {
    if (!safeUrl) return;
    try {
      await navigator.clipboard.writeText(data.sandboxUrl);
      setCopied(true);
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Unable to copy URL in this browser context.");
    }
  };

  const handleOpenExternal = () => {
    if (!safeUrl) return;
    window.open(data.sandboxUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="flex flex-col w-full h-full min-h-0">
      <div className="p-2 border-b bg-sidebar flex items-center gap-x-2">
        <Hint text="Refresh preview" side="bottom" align="start">
          <Button
            size="sm"
            variant="outline"
            onClick={onRefresh}
            disabled={!safeUrl}
            aria-label="Refresh preview"
          >
            <RefreshCcwIcon aria-hidden="true" />
          </Button>
        </Hint>
        <Hint text={copied ? "Copied" : "Click to copy URL"} side="bottom">
          <Button
            size="sm"
            variant="outline"
            onClick={handleCopy}
            disabled={!safeUrl || copied}
            aria-label="Copy sandbox URL"
            className="flex-1 justify-start text-start font-normal min-w-0"
          >
            <span className="truncate font-mono text-xs">
              {safeUrl ? data.sandboxUrl : "Invalid preview URL"}
            </span>
          </Button>
        </Hint>
        <Hint text="Open in a new tab" side="bottom" align="end">
          <Button
            size="sm"
            disabled={!safeUrl}
            variant="outline"
            aria-label="Open preview in new tab"
            onClick={handleOpenExternal}
          >
            <ExternalLinkIcon aria-hidden="true" />
          </Button>
        </Hint>
      </div>
      {isExpired && (
        <div
          role="status"
          className="px-3 py-2 border-b bg-muted text-xs text-muted-foreground flex items-center gap-2"
        >
          <ClockIcon className="size-3.5 shrink-0" aria-hidden="true" />
          <span>
            This sandbox session has expired after 30 minutes. Send a follow-up
            message to spin up a fresh live preview with your saved files, or
            inspect the source in the Code tab.
          </span>
        </div>
      )}
      {safeUrl ? (
        <iframe
          key={fragmentKey}
          title={data.title || "Live app preview"}
          className="flex-1 h-full w-full bg-background"
          sandbox="allow-forms allow-scripts allow-same-origin"
          referrerPolicy="no-referrer"
          loading="lazy"
          src={data.sandboxUrl}
        />
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center gap-2 text-muted-foreground">
          <AlertTriangleIcon className="size-6" aria-hidden="true" />
          <p className="text-sm font-medium text-foreground">
            Preview URL blocked for safety
          </p>
          <p className="text-xs max-w-sm">
            Only HTTPS previews hosted on verified E2B sandbox domains can be
            embedded here.
          </p>
        </div>
      )}
    </div>
  );
}
