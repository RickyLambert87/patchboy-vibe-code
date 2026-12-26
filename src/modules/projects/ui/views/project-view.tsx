"use client";

import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import { Suspense, useState } from "react";
import { ErrorBoundary } from "react-error-boundary";
import {
  EyeIcon,
  CodeIcon,
  CrownIcon,
  MessageSquareIcon,
  SparklesIcon,
} from "lucide-react";

import { Fragment } from "@/generated/prisma";
import { useIsMobile } from "@/hooks/use-mobile";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { UserControl } from "@/components/user-control";
import { FileExplorer } from "@/components/file-explorer";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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

const EmptyPreviewState = ({ tab }: { tab: "preview" | "code" }) => (
  <div className="h-full w-full flex flex-col items-center justify-center p-8 text-center gap-3 text-muted-foreground">
    <div className="size-11 rounded-xl border bg-sidebar flex items-center justify-center">
      {tab === "preview" ? (
        <SparklesIcon className="size-5 text-primary" aria-hidden="true" />
      ) : (
        <CodeIcon className="size-5 text-primary" aria-hidden="true" />
      )}
    </div>
    <div className="space-y-1 max-w-xs">
      <p className="text-sm font-medium text-foreground">
        {tab === "preview" ? "Live preview will appear here" : "No code files yet"}
      </p>
      <p className="text-xs">
        Wait for the active build to complete or select a generated preview card
        from the conversation.
      </p>
    </div>
  </div>
);

export const ProjectView = ({ projectId }: Props) => {
  const { has } = useAuth();
  const hasProAccess = has?.({ plan: "pro" });
  const isMobile = useIsMobile();

  const [activeFragment, setActiveFragment] = useState<Fragment | null>(null);
  const [tabState, setTabState] = useState<"preview" | "code">("preview");
  const [mobileTab, setMobileTab] = useState<"chat" | "preview" | "code">(
    "chat",
  );

  const chatPane = (
    <div className="flex flex-col flex-1 min-h-0 h-full">
      <ErrorBoundary
        fallback={
          <div className="p-3 border-b text-xs text-destructive">
            Unable to load project header.
          </div>
        }
      >
        <Suspense
          fallback={
            <div className="p-2 border-b">
              <Skeleton className="h-7 w-36" />
            </div>
          }
        >
          <ProjectHeader projectId={projectId} />
        </Suspense>
      </ErrorBoundary>
      <ErrorBoundary
        fallback={
          <div className="p-4 text-sm text-destructive">
            Unable to load conversation messages.
          </div>
        }
      >
        <Suspense
          fallback={
            <div className="p-4 space-y-3">
              <Skeleton className="h-14 w-3/4 ml-auto" />
              <Skeleton className="h-20 w-4/5" />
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
      <div className="h-dvh flex flex-col">
        <Tabs
          className="h-full flex flex-col gap-y-0"
          value={mobileTab}
          onValueChange={(v) => setMobileTab(v as "chat" | "preview" | "code")}
        >
          <div className="w-full flex items-center p-2 border-b gap-x-2 bg-background">
            <TabsList className="h-9 p-0.5 border rounded-md">
              <TabsTrigger value="chat" className="rounded-md px-2.5 text-xs">
                <MessageSquareIcon aria-hidden="true" />
                <span>Chat</span>
              </TabsTrigger>
              <TabsTrigger value="preview" className="rounded-md px-2.5 text-xs">
                <EyeIcon aria-hidden="true" />
                <span>Demo</span>
              </TabsTrigger>
              <TabsTrigger value="code" className="rounded-md px-2.5 text-xs">
                <CodeIcon aria-hidden="true" />
                <span>Code</span>
              </TabsTrigger>
            </TabsList>
            <div className="ml-auto flex items-center gap-x-2">
              {!hasProAccess && (
                <Button asChild size="sm" variant="tertiary">
                  <Link href="/pricing" aria-label="Upgrade plan">
                    <CrownIcon aria-hidden="true" />
                  </Link>
                </Button>
              )}
              <UserControl />
            </div>
          </div>
          <TabsContent value="chat" className="flex-1 min-h-0 flex flex-col">
            {chatPane}
          </TabsContent>
          <TabsContent value="preview" className="flex-1 min-h-0">
            {activeFragment ? (
              <FragmentWeb data={activeFragment} />
            ) : (
              <EmptyPreviewState tab="preview" />
            )}
          </TabsContent>
          <TabsContent value="code" className="flex-1 min-h-0">
            {activeFragment?.files ? (
              <FileExplorer
                files={activeFragment.files as Record<string, string>}
              />
            ) : (
              <EmptyPreviewState tab="code" />
            )}
          </TabsContent>
        </Tabs>
      </div>
    );
  }

  return (
    <div className="h-screen">
      <ResizablePanelGroup direction="horizontal">
        <ResizablePanel
          defaultSize={35}
          minSize={20}
          className="flex flex-col min-h-0"
        >
          {chatPane}
        </ResizablePanel>
        <ResizableHandle className="hover:bg-primary transition-colors" />
        <ResizablePanel defaultSize={65} minSize={50} className="min-h-0">
          <Tabs
            className="h-full gap-y-0"
            defaultValue="preview"
            value={tabState}
            onValueChange={(value) => setTabState(value as "preview" | "code")}
          >
            <div className="w-full flex items-center p-2 border-b gap-x-2">
              <TabsList className="h-8 p-0 border rounded-md">
                <TabsTrigger value="preview" className="rounded-md">
                  <EyeIcon aria-hidden="true" /> <span>Demo</span>
                </TabsTrigger>
                <TabsTrigger value="code" className="rounded-md">
                  <CodeIcon aria-hidden="true" /> <span>Code</span>
                </TabsTrigger>
              </TabsList>
              <div className="ml-auto flex items-center gap-x-2">
                {!hasProAccess && (
                  <Button asChild size="sm" variant="tertiary">
                    <Link href="/pricing">
                      <CrownIcon aria-hidden="true" /> Upgrade
                    </Link>
                  </Button>
                )}
                <UserControl />
              </div>
            </div>
            <TabsContent value="preview" className="min-h-0">
              {activeFragment ? (
                <FragmentWeb data={activeFragment} />
              ) : (
                <EmptyPreviewState tab="preview" />
              )}
            </TabsContent>
            <TabsContent value="code" className="min-h-0">
              {activeFragment?.files ? (
                <FileExplorer
                  files={activeFragment.files as Record<string, string>}
                />
              ) : (
                <EmptyPreviewState tab="code" />
              )}
            </TabsContent>
          </Tabs>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
};
