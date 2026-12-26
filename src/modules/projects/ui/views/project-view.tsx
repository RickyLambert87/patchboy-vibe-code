"use client";

import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import { Suspense, useState } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { useQuery } from "@tanstack/react-query";
import {
  CodeIcon,
  CrownIcon,
  EyeIcon,
  MessageSquareIcon,
  RadioIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { useTRPC } from "@/trpc/client";
import { Fragment } from "@/generated/prisma";
import { useIsMobile } from "@/hooks/use-mobile";
import { Skeleton } from "@/components/ui/skeleton";
import { UserControl } from "@/components/user-control";
import { FileExplorer } from "@/components/file-explorer";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";

import { FragmentWeb } from "../components/fragment-web";
import { ProjectHeader } from "../components/project-header";
import { MessagesContainer } from "../components/messages-container";

interface Props {
  projectId: string;
}

const EmptyMonitorState = ({ tab }: { tab: "preview" | "code" }) => (
  <div className="h-full w-full flex items-center justify-center p-8 bg-[#0A0B0A] text-center">
    <div className="max-w-sm w-full rounded-lg border border-dashed border-[#3C423A] bg-[#1A1C19] p-6 space-y-2">
      <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-[#C8FF2E]">
        <RadioIcon className="size-3.5" aria-hidden="true" />
        <span>No Signal Yet</span>
      </div>
      <p className="text-base font-bold text-[#F2F4EE]">
        {tab === "preview" ? "Monitor bay is armed." : "Code console is empty."}
      </p>
      <p className="text-xs text-[#858C80] leading-relaxed">
        Your live Next.js preview and source files will boot here automatically
        once the active build completes, or select a saved snapshot from the
        console.
      </p>
    </div>
  </div>
);

export const ProjectView = ({ projectId }: Props) => {
  const { has } = useAuth();
  const hasProAccess = has?.({ plan: "pro" });
  const isMobile = useIsMobile();
  const trpc = useTRPC();

  const { data: projectMeta } = useQuery(
    trpc.projects.getOne.queryOptions({ id: projectId }),
  );

  const [activeFragment, setActiveFragment] = useState<Fragment | null>(null);
  const [tabState, setTabState] = useState<"preview" | "code">("preview");
  const [viewport, setViewport] = useState<"desktop" | "tablet" | "mobile">(
    "desktop",
  );
  const [mobileTab, setMobileTab] = useState<"chat" | "preview" | "code">(
    "chat",
  );

  const fileCount =
    activeFragment?.files &&
    typeof activeFragment.files === "object" &&
    !Array.isArray(activeFragment.files)
      ? Object.keys(activeFragment.files as Record<string, unknown>).length
      : 0;

  const chatPane = (
    <div className="flex flex-col flex-1 min-h-0 h-full bg-[#1A1C19]">
      <ErrorBoundary
        fallback={
          <div className="p-3 border-b border-[#2E322C] font-mono text-xs text-[#FCA5A5]">
            Unable to load channel header.
          </div>
        }
      >
        <Suspense
          fallback={
            <div className="p-3 border-b border-[#2E322C]">
              <Skeleton className="h-7 w-36 bg-[#222521]" />
            </div>
          }
        >
          <ProjectHeader projectId={projectId} />
        </Suspense>
      </ErrorBoundary>
      <ErrorBoundary
        fallback={
          <div className="p-4 font-mono text-xs text-[#FCA5A5]">
            Unable to load conversation feed.
          </div>
        }
      >
        <Suspense
          fallback={
            <div className="p-4 space-y-3">
              <Skeleton className="h-14 w-3/4 ml-auto bg-[#222521]" />
              <Skeleton className="h-20 w-4/5 bg-[#222521]" />
            </div>
          }
        >
          <MessagesContainer
            projectId={projectId}
            activeFragment={activeFragment}
            setActiveFragment={setActiveFragment}
            onUserSelectFragment={(fragment) => {
              if (isMobile && fragment) {
                setMobileTab("preview");
              }
            }}
          />
        </Suspense>
      </ErrorBoundary>
    </div>
  );

  if (isMobile) {
    return (
      <div className="h-dvh flex flex-col bg-[#121311]">
        <div className="px-2.5 py-2 border-b border-[#2E322C] bg-[#161815] flex items-center gap-2">
          <div
            role="tablist"
            aria-label="Mobile studio panels"
            className="flex-1 inline-flex items-center gap-1 p-1 rounded-lg bg-[#0A0B0A] border border-[#2E322C]"
          >
            {(
              [
                { id: "chat", label: "Chat", icon: MessageSquareIcon },
                { id: "preview", label: "Preview", icon: EyeIcon },
                { id: "code", label: "Code", icon: CodeIcon },
              ] as const
            ).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={mobileTab === id}
                onClick={() => setMobileTab(id)}
                className={cn(
                  "flex-1 min-h-9 px-2 rounded-[5px] font-mono text-[11px] font-bold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 transition-colors",
                  mobileTab === id
                    ? "bg-[#222521] border border-[#3C423A] text-[#F2F4EE] shadow-[inset_0_2px_0_#C8FF2E]"
                    : "text-[#858C80]",
                )}
              >
                <Icon className="size-3.5" aria-hidden="true" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {!hasProAccess && (
              <Link
                href="/pricing"
                aria-label="Upgrade plan"
                className="pb-key-chassis size-9 rounded inline-flex items-center justify-center text-[#C8FF2E]"
              >
                <CrownIcon className="size-4" aria-hidden="true" />
              </Link>
            )}
            <UserControl />
          </div>
        </div>

        <div className="flex-1 min-h-0 flex flex-col">
          {mobileTab === "chat" && chatPane}
          {mobileTab === "preview" &&
            (activeFragment ? (
              <FragmentWeb
                data={activeFragment}
                projectId={projectId}
                projectName={projectMeta?.name}
                viewport="desktop"
                onFragmentUpdated={setActiveFragment}
              />
            ) : (
              <EmptyMonitorState tab="preview" />
            ))}
          {mobileTab === "code" &&
            (activeFragment?.files ? (
              <FileExplorer
                files={activeFragment.files as Record<string, string>}
                projectName={projectMeta?.name}
              />
            ) : (
              <EmptyMonitorState tab="code" />
            ))}
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-[#121311]">
      <ResizablePanelGroup direction="horizontal">
        <ResizablePanel
          defaultSize={33}
          minSize={22}
          className="flex flex-col min-h-0"
        >
          {chatPane}
        </ResizablePanel>
        <ResizableHandle className="bg-[#2E322C] hover:bg-[#C8FF2E] transition-colors" />
        <ResizablePanel
          defaultSize={67}
          minSize={50}
          className="flex flex-col min-h-0"
        >
          <div className="min-h-[52px] px-3 py-1.5 border-b border-[#2E322C] bg-[#161815] flex items-center gap-3">
            <div
              role="tablist"
              aria-label="Preview or Code"
              className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#0A0B0A] border border-[#2E322C]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={tabState === "preview"}
                onClick={() => setTabState("preview")}
                className={cn(
                  "min-h-8 px-3 rounded-[5px] font-mono text-[11px] font-bold uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors",
                  tabState === "preview"
                    ? "bg-[#222521] border border-[#3C423A] text-[#F2F4EE] shadow-[inset_0_2px_0_#C8FF2E]"
                    : "text-[#858C80] hover:text-[#F2F4EE]",
                )}
              >
                <EyeIcon className="size-3.5" aria-hidden="true" />
                <span>Preview</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tabState === "code"}
                onClick={() => setTabState("code")}
                className={cn(
                  "min-h-8 px-3 rounded-[5px] font-mono text-[11px] font-bold uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors",
                  tabState === "code"
                    ? "bg-[#222521] border border-[#3C423A] text-[#F2F4EE] shadow-[inset_0_2px_0_#C8FF2E]"
                    : "text-[#858C80] hover:text-[#F2F4EE]",
                )}
              >
                <CodeIcon className="size-3.5" aria-hidden="true" />
                <span>Code{fileCount > 0 ? ` (${fileCount})` : ""}</span>
              </button>
            </div>

            {tabState === "preview" && (
              <div
                aria-label="Preview viewport width"
                className="hidden lg:inline-flex items-center gap-1"
              >
                {(
                  [
                    { id: "desktop", label: "1440" },
                    { id: "tablet", label: "768" },
                    { id: "mobile", label: "390" },
                  ] as const
                ).map((vp) => (
                  <button
                    key={vp.id}
                    type="button"
                    aria-pressed={viewport === vp.id}
                    onClick={() => setViewport(vp.id)}
                    className={cn(
                      "min-h-7 px-2.5 rounded font-mono text-[11px] font-bold border transition-colors",
                      viewport === vp.id
                        ? "bg-[#C8FF2E]/12 border-[#C8FF2E] text-[#C8FF2E]"
                        : "bg-[#1A1C19] border-[#2E322C] text-[#858C80] hover:text-[#F2F4EE]",
                    )}
                  >
                    {vp.label}
                  </button>
                ))}
              </div>
            )}

            <div className="ml-auto flex items-center gap-2">
              {!hasProAccess && (
                <Link
                  href="/pricing"
                  className="pb-key-chassis min-h-8 px-3 rounded font-mono text-[11px] font-bold uppercase tracking-wider inline-flex items-center gap-1.5 text-[#C8FF2E]"
                >
                  <CrownIcon className="size-3.5" aria-hidden="true" />
                  <span>Upgrade</span>
                </Link>
              )}
              <UserControl />
            </div>
          </div>

          <div className="flex-1 min-h-0">
            {tabState === "preview" ? (
              activeFragment ? (
                <FragmentWeb
                  data={activeFragment}
                  projectId={projectId}
                  projectName={projectMeta?.name}
                  viewport={viewport}
                  onFragmentUpdated={setActiveFragment}
                />
              ) : (
                <EmptyMonitorState tab="preview" />
              )
            ) : activeFragment?.files ? (
              <FileExplorer
                files={activeFragment.files as Record<string, string>}
                projectName={projectMeta?.name}
              />
            ) : (
              <EmptyMonitorState tab="code" />
            )}
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
};
