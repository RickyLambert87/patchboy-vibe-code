import Link from "next/link";
import { Suspense } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";

import { getQueryClient, trpc } from "@/trpc/server";
import { Skeleton } from "@/components/ui/skeleton";
import { ProjectView } from "@/modules/projects/ui/views/project-view";

interface Props {
  params: Promise<{
    projectId: string;
  }>;
}

const ProjectErrorFallback = () => (
  <div className="h-screen flex items-center justify-center p-6 pb-chassis-grid">
    <div className="max-w-sm w-full rounded-xl border border-[#3C423A] bg-[#1A1C19] p-6 text-center space-y-3">
      <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#FCA5A5]">
        Channel Unavailable
      </p>
      <h1 className="text-base font-bold text-[#F2F4EE]">
        Unable to load patch
      </h1>
      <p className="text-sm text-[#B8BEB2]">
        This project could not be found or you do not have permission to view
        it.
      </p>
      <Link
        href="/"
        className="pb-key-chassis min-h-9 px-4 rounded-md font-mono text-xs font-bold uppercase tracking-wider inline-flex items-center"
      >
        ← Back to Deck
      </Link>
    </div>
  </div>
);

const ProjectLoadingFallback = () => (
  <div className="h-screen flex flex-col md:flex-row bg-[#121311]">
    <div className="w-full md:w-[33%] border-b md:border-b-0 md:border-r border-[#2E322C] bg-[#1A1C19] p-4 space-y-4">
      <Skeleton className="h-8 w-40 bg-[#222521]" />
      <Skeleton className="h-16 w-full bg-[#222521]" />
      <Skeleton className="h-24 w-4/5 bg-[#222521]" />
    </div>
    <div className="hidden md:flex flex-1 flex-col p-4 space-y-4 bg-[#0A0B0A]">
      <Skeleton className="h-9 w-full bg-[#1A1C19]" />
      <Skeleton className="flex-1 w-full rounded-lg bg-[#1A1C19]" />
    </div>
  </div>
);

const Page = async ({ params }: Props) => {
  const { projectId } = await params;

  const queryClient = getQueryClient();
  void queryClient.prefetchQuery(
    trpc.messages.getMany.queryOptions({
      projectId,
    }),
  );
  void queryClient.prefetchQuery(
    trpc.projects.getOne.queryOptions({
      id: projectId,
    }),
  );
  void queryClient.prefetchQuery(trpc.usage.status.queryOptions());

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <ErrorBoundary fallback={<ProjectErrorFallback />}>
        <Suspense fallback={<ProjectLoadingFallback />}>
          <ProjectView projectId={projectId} />
        </Suspense>
      </ErrorBoundary>
    </HydrationBoundary>
  );
};

export default Page;
