"use client";

import { toast } from "sonner";
import { useEffect, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangleIcon,
  ClockIcon,
  DownloadIcon,
  ExternalLinkIcon,
  Loader2Icon,
  RefreshCcwIcon,
  ZapIcon,
} from "lucide-react";

import { Hint } from "@/components/hint";
import { cn, isSafeSandboxUrl } from "@/lib/utils";
import { downloadFilesAsZip } from "@/lib/zip";
import { useTRPC } from "@/trpc/client";
import { Fragment } from "@/generated/prisma";

interface Props {
  data: Fragment;
  projectId: string;
  projectName?: string;
  viewport?: "desktop" | "tablet" | "mobile";
  onFragmentUpdated?: (fragment: Fragment) => void;
}

export function FragmentWeb({
  data,
  projectId,
  projectName = "patchbay-app",
  viewport = "desktop",
  onFragmentUpdated,
}: Props) {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const [copied, setCopied] = useState(false);
  const [fragmentKey, setFragmentKey] = useState(0);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const safeUrl = isSafeSandboxUrl(data.sandboxUrl);
  const isExpired = Boolean(
    data.sandboxExpiresAt &&
      new Date(data.sandboxExpiresAt).getTime() < Date.now(),
  );

  const wakeSandbox = useMutation(
    trpc.projects.wakeSandbox.mutationOptions({
      onSuccess: (updated) => {
        onFragmentUpdated?.(updated);
        setFragmentKey((prev) => prev + 1);
        queryClient.invalidateQueries(
          trpc.messages.getMany.queryOptions({ projectId }),
        );
        queryClient.invalidateQueries(trpc.projects.getMany.queryOptions());
        toast.success("Sandbox is awake and ready.");
      },
      onError: (error) => {
        toast.error(error.message);
      },
    }),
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

  const handleDownloadZip = () => {
    const files =
      data.files && typeof data.files === "object" && !Array.isArray(data.files)
        ? (data.files as Record<string, string>)
        : {};
    if (Object.keys(files).length === 0) {
      toast.error("No saved source files found in this snapshot.");
      return;
    }
    downloadFilesAsZip(files, projectName);
    toast.success("Downloaded project source as ZIP.");
  };

  const frameWidthClass =
    viewport === "mobile"
      ? "max-w-[390px]"
      : viewport === "tablet"
        ? "max-w-[768px]"
        : "max-w-full";

  return (
    <div className="flex flex-col w-full h-full min-h-0 bg-[#0A0B0A]">
      <div className="px-3 py-2 border-b border-[#2E322C] bg-[#1A1C19] flex items-center gap-2">
        <Hint text="Refresh preview" side="bottom" align="start">
          <button
            type="button"
            onClick={onRefresh}
            disabled={!safeUrl}
            aria-label="Refresh sandbox preview"
            className="pb-key-chassis size-9 rounded inline-flex items-center justify-center shrink-0"
          >
            <RefreshCcwIcon className="size-3.5" aria-hidden="true" />
          </button>
        </Hint>

        <Hint text={copied ? "Copied" : "Click to copy URL"} side="bottom">
          <button
            type="button"
            onClick={handleCopy}
            disabled={!safeUrl || copied}
            aria-label="Copy sandbox URL"
            className="flex-1 min-w-0 min-h-9 px-3 rounded bg-[#0A0B0A] border border-[#2E322C] hover:border-[#3C423A] flex items-center justify-between gap-2 text-left"
          >
            <span className="truncate font-mono text-xs text-[#B8BEB2]">
              {safeUrl ? data.sandboxUrl : "Invalid preview URL"}
            </span>
            {safeUrl && (
              <span className="font-mono text-[10px] font-bold text-[#86EFAC] shrink-0">
                {copied ? "COPIED" : "HTTPS ✓"}
              </span>
            )}
          </button>
        </Hint>

        <Hint text="Download ZIP" side="bottom">
          <button
            type="button"
            onClick={handleDownloadZip}
            aria-label="Download project source as ZIP"
            className="pb-key-chassis min-h-9 px-2.5 rounded font-mono text-[11px] font-bold uppercase tracking-wider inline-flex items-center gap-1.5 shrink-0"
          >
            <DownloadIcon className="size-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">ZIP</span>
          </button>
        </Hint>

        <Hint text="Open in a new tab" side="bottom" align="end">
          <button
            type="button"
            disabled={!safeUrl}
            aria-label="Open preview in new tab"
            onClick={handleOpenExternal}
            className="pb-key-chassis size-9 rounded inline-flex items-center justify-center shrink-0"
          >
            <ExternalLinkIcon className="size-3.5" aria-hidden="true" />
          </button>
        </Hint>
      </div>

      {isExpired && (
        <div
          role="status"
          className="px-3.5 py-2.5 border-b border-[#FF5C28]/35 bg-[#FF5C28]/15 text-[#FF8A65] text-xs flex flex-wrap items-center justify-between gap-2"
        >
          <span className="inline-flex items-center gap-2">
            <ClockIcon className="size-3.5 shrink-0" aria-hidden="true" />
            <span>
              <strong>Sandbox went to sleep after 30 min.</strong> All saved
              files remain stored in PostgreSQL.
            </span>
          </span>
          <button
            type="button"
            disabled={wakeSandbox.isPending}
            onClick={() => wakeSandbox.mutate({ fragmentId: data.id })}
            className="pb-key-acid min-h-8 px-3 rounded font-mono text-[11px] font-bold uppercase tracking-wider inline-flex items-center gap-1.5"
          >
            {wakeSandbox.isPending ? (
              <>
                <Loader2Icon
                  className="size-3.5 animate-spin"
                  aria-hidden="true"
                />
                <span>Waking...</span>
              </>
            ) : (
              <>
                <ZapIcon className="size-3.5" aria-hidden="true" />
                <span>Wake Sandbox</span>
              </>
            )}
          </button>
        </div>
      )}

      {safeUrl ? (
        <div className="flex-1 min-h-0 overflow-auto p-3 sm:p-4 bg-[#0A0B0A] shadow-[inset_0_4px_18px_rgba(0,0,0,0.8)] flex justify-center">
          <div
            className={cn(
              "w-full h-full rounded-lg border border-[#3C423A] overflow-hidden bg-[#121311] transition-[max-width] duration-200",
              frameWidthClass,
            )}
          >
            <iframe
              key={fragmentKey}
              title={data.title || "Live app preview"}
              className="h-full w-full bg-white"
              sandbox="allow-forms allow-scripts allow-same-origin"
              referrerPolicy="no-referrer"
              loading="lazy"
              src={data.sandboxUrl}
            />
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center gap-2 text-[#858C80]">
          <AlertTriangleIcon
            className="size-6 text-[#FF8A65]"
            aria-hidden="true"
          />
          <p className="text-sm font-bold text-[#F2F4EE]">
            Preview URL blocked for safety
          </p>
          <p className="text-xs max-w-sm">
            Only HTTPS previews hosted on verified E2B sandbox domains can be
            embedded in the monitor bay.
          </p>
        </div>
      )}
    </div>
  );
}
