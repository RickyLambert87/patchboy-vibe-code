"use client";

import Link from "next/link";
import Image from "next/image";
import { toast } from "sonner";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from "@tanstack/react-query";
import {
  CheckIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  PencilIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react";

import { useTRPC } from "@/trpc/client";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Props {
  projectId: string;
}

export const ProjectHeader = ({ projectId }: Props) => {
  const trpc = useTRPC();
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: project } = useSuspenseQuery(
    trpc.projects.getOne.queryOptions({ id: projectId }),
  );

  const [isRenaming, setIsRenaming] = useState(false);
  const [draftName, setDraftName] = useState(project.name);

  const renameProject = useMutation(
    trpc.projects.rename.mutationOptions({
      onSuccess: () => {
        setIsRenaming(false);
        queryClient.invalidateQueries(
          trpc.projects.getOne.queryOptions({ id: projectId }),
        );
        queryClient.invalidateQueries(trpc.projects.getMany.queryOptions());
        toast.success("Channel renamed.");
      },
      onError: (error) => toast.error(error.message),
    }),
  );

  const deleteProject = useMutation(
    trpc.projects.delete.mutationOptions({
      onSuccess: () => {
        queryClient.invalidateQueries(trpc.projects.getMany.queryOptions());
        toast.success("Project deleted.");
        router.push("/");
      },
      onError: (error) => toast.error(error.message),
    }),
  );

  return (
    <header className="min-h-[52px] px-3 py-1.5 flex justify-between items-center gap-2 border-b border-[#2E322C] bg-[#161815]">
      {isRenaming ? (
        <form
          className="flex items-center gap-1.5 flex-1 min-w-0"
          onSubmit={(e) => {
            e.preventDefault();
            if (!draftName.trim()) return;
            renameProject.mutate({ id: projectId, name: draftName.trim() });
          }}
        >
          <input
            type="text"
            value={draftName}
            onChange={(e) => setDraftName(e.target.value)}
            aria-label="Project name"
            autoFocus
            maxLength={80}
            className="flex-1 min-w-0 min-h-8 px-2.5 rounded bg-[#0A0B0A] border border-[#C8FF2E] font-mono text-xs text-[#F2F4EE] focus:outline-none"
          />
          <button
            type="submit"
            disabled={renameProject.isPending || !draftName.trim()}
            aria-label="Save name"
            className="pb-key-acid size-8 rounded inline-flex items-center justify-center shrink-0"
          >
            <CheckIcon className="size-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => {
              setIsRenaming(false);
              setDraftName(project.name);
            }}
            aria-label="Cancel rename"
            className="pb-key-chassis size-8 rounded inline-flex items-center justify-center shrink-0"
          >
            <XIcon className="size-3.5" aria-hidden="true" />
          </button>
        </form>
      ) : (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex items-center gap-2 min-w-0 px-2 py-1.5 rounded hover:bg-[#222521] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8FF2E]"
            >
              <Image
                src="/logo.svg"
                alt="PATCHBAY"
                width={20}
                height={20}
                className="shrink-0"
              />
              <span className="font-mono text-xs font-bold tracking-wide text-[#F2F4EE] truncate">
                {project.name}
              </span>
              <ChevronDownIcon
                className="size-3.5 text-[#858C80] shrink-0"
                aria-hidden="true"
              />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            side="bottom"
            align="start"
            className="bg-[#1A1C19] border-[#3C423A]"
          >
            <DropdownMenuItem asChild>
              <Link href="/" className="font-mono text-xs">
                <ChevronLeftIcon className="size-3.5" aria-hidden="true" />
                <span>Back to Deck</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-[#2E322C]" />
            <DropdownMenuItem
              onClick={() => {
                setDraftName(project.name);
                setIsRenaming(true);
              }}
              className="font-mono text-xs"
            >
              <PencilIcon className="size-3.5" aria-hidden="true" />
              <span>Rename patch</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => deleteProject.mutate({ id: projectId })}
              className="font-mono text-xs text-[#FCA5A5] focus:text-[#FCA5A5]"
            >
              <Trash2Icon className="size-3.5" aria-hidden="true" />
              <span>Delete patch</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}

      <Link
        href="/"
        className="pb-key-chassis min-h-8 px-2.5 rounded font-mono text-[10px] font-bold uppercase tracking-wider inline-flex items-center gap-1 shrink-0"
      >
        <ChevronLeftIcon className="size-3" aria-hidden="true" />
        <span>Deck</span>
      </Link>
    </header>
  );
};
