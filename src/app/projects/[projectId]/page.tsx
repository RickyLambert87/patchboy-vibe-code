import Link from "next/link";
import { Suspense } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";

import { getQueryClient, trpc } from "@/trpc/server";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ProjectView } from "@/modules/projects/ui/views/project-view";

interface Props {
  params: Promise<{
    projectId: string;
  }>;
}

const ProjectErrorFallback = () => (
  <div className="h-screen flex items-center justify-center p-6">
    <div className="max-w-sm w-full rounded-xl border bg-card p-6 text-center space-y-3">
      <h1 className="text-base font-semibold">Unable to load project</h1>
      <p className="text-sm text-muted-foreground">
        This project could not be found or you do not have access to it.
      </p>
      <Button asChild size="sm" variant="outline">
        <Link href="/">Back to Dashboard</Link>
      </Button>
    </div>
  </div>
);

const ProjectLoadingFallback = () => (
  <div className="h-screen flex flex-col md:flex-row">
    <div className="w-full md:w-[35%] border-b md:border-b-0 md:border-r p-4 space-y-4">
      <Skeleton className="h-8 w-40" />
      <Skeleton className="h-16 w-full" />
      <Skeleton className="h-24 w-4/5" />
    </div>
    <div className="hidden md:flex flex-1 flex-col p-4 space-y-4">
      <Skeleton className="h-9 w-full" />
      <Skeleton className="flex-1 w-full rounded-lg" />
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
