"use client";

import Link from "next/link";
import { toast } from "sonner";
import { useState } from "react";
import { useUser } from "@clerk/nextjs";
import { formatDistanceToNow } from "date-fns";
import {
  CheckIcon,
  PencilIcon,
  SearchIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useTRPC } from "@/trpc/client";

export const ProjectsList = () => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const { user, isLoaded } = useUser();

  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const { data: projects } = useQuery({
    ...trpc.projects.getMany.queryOptions(),
    enabled: Boolean(isLoaded && user),
  });

  const renameProject = useMutation(
    trpc.projects.rename.mutationOptions({
      onSuccess: () => {
        setEditingId(null);
        setDraftName("");
        queryClient.invalidateQueries(trpc.projects.getMany.queryOptions());
        toast.success("Project renamed.");
      },
      onError: (error) => {
        toast.error(error.message);
      },
    }),
  );

  const deleteProject = useMutation(
    trpc.projects.delete.mutationOptions({
      onSuccess: () => {
        setConfirmDeleteId(null);
        queryClient.invalidateQueries(trpc.projects.getMany.queryOptions());
        toast.success("Project deleted.");
      },
      onError: (error) => {
        toast.error(error.message);
      },
    }),
  );

  if (!isLoaded || !user) return null;

  const query = search.trim().toLowerCase();
  const filteredProjects = (projects ?? []).filter(
    (project) =>
      !query ||
      project.name.toLowerCase().includes(query) ||
      (project.latestTitle ?? "").toLowerCase().includes(query),
  );

  const getStatusBadge = (project: (typeof filteredProjects)[number]) => {
    if (project.latestMessageRole === "USER") {
      return (
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded font-mono text-[10px] font-bold uppercase tracking-wider bg-[#FF5C28]/15 text-[#FF8A65] border border-[#FF5C28]/35">
          <span
            className="size-1.5 rounded-full pb-led-busy motion-safe:animate-pulse"
            aria-hidden="true"
          />
          Patching
        </span>
      );
    }

    if (project.latestMessageType === "ERROR") {
      return (
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded font-mono text-[10px] font-bold uppercase tracking-wider bg-[#EF4444]/15 text-[#FCA5A5] border border-[#EF4444]/35">
          <span className="size-1.5 rounded-full pb-led-err" aria-hidden="true" />
          Refunded
        </span>
      );
    }

    if (
      project.sandboxExpiresAt &&
      new Date(project.sandboxExpiresAt).getTime() > Date.now()
    ) {
      const minsLeft = Math.max(
        1,
        Math.round(
          (new Date(project.sandboxExpiresAt).getTime() - Date.now()) / 60_000,
        ),
      );
      return (
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded font-mono text-[10px] font-bold uppercase tracking-wider tabular-nums bg-[#22C55E]/15 text-[#86EFAC] border border-[#22C55E]/30">
          <span className="size-1.5 rounded-full pb-led-live" aria-hidden="true" />
          Live · {minsLeft}m
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded font-mono text-[10px] font-bold uppercase tracking-wider bg-[#0A0B0A] text-[#858C80] border border-[#2E322C]">
        <span className="size-1.5 rounded-full pb-led-off" aria-hidden="true" />
        Sleeping
      </span>
    );
  };

  return (
    <section
      aria-label="Saved project patches"
      className="rounded-xl border border-[#2E322C] bg-[#1A1C19] overflow-hidden"
    >
      <div className="px-4 sm:px-5 py-3.5 border-b border-[#2E322C] bg-[#161815] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h2 className="font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#F2F4EE]">
            Saved Patches
          </h2>
          <span className="px-2 py-0.5 rounded bg-[#0A0B0A] border border-[#2E322C] font-mono text-[10px] font-bold uppercase text-[#858C80] tabular-nums">
            {String(filteredProjects.length).padStart(2, "0")}{" "}
            {filteredProjects.length === 1 ? "Channel" : "Channels"}
          </span>
        </div>

        <div className="relative w-full sm:w-64">
          <SearchIcon
            className="size-3.5 text-[#858C80] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Filter saved projects"
            placeholder="Filter patches..."
            className="w-full min-h-9 pl-8 pr-3 rounded bg-[#0A0B0A] border border-[#2E322C] font-mono text-xs text-[#F2F4EE] placeholder:text-[#676E62] focus:border-[#C8FF2E] focus:outline-none"
          />
        </div>
      </div>

      {filteredProjects.length === 0 ? (
        <div className="p-10 text-center">
          <p className="font-mono text-xs uppercase tracking-wider text-[#858C80]">
            {projects?.length === 0
              ? "No patches saved yet — load a starter pad above to launch your first app."
              : "No saved patches match your filter."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-[#2E322C]">
          {filteredProjects.map((project, index) => {
            const channelNum = String(filteredProjects.length - index).padStart(
              2,
              "0",
            );
            const isEditing = editingId === project.id;
            const isConfirmingDelete = confirmDeleteId === project.id;

            return (
              <div
                key={project.id}
                className="p-4 sm:p-5 bg-[#1A1C19] hover:bg-[#20231F] transition-colors flex flex-col gap-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-bold text-[#858C80]">
                    CH {channelNum}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {getStatusBadge(project)}
                  </div>
                </div>

                {isEditing ? (
                  <form
                    className="flex items-center gap-1.5"
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!draftName.trim()) return;
                      renameProject.mutate({
                        id: project.id,
                        name: draftName.trim(),
                      });
                    }}
                  >
                    <input
                      type="text"
                      value={draftName}
                      onChange={(e) => setDraftName(e.target.value)}
                      aria-label="New project name"
                      autoFocus
                      maxLength={80}
                      className="flex-1 min-h-9 px-2.5 rounded bg-[#0A0B0A] border border-[#C8FF2E] text-sm text-[#F2F4EE] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={renameProject.isPending || !draftName.trim()}
                      aria-label="Save new name"
                      className="pb-key-acid size-9 rounded inline-flex items-center justify-center"
                    >
                      <CheckIcon className="size-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(null);
                        setDraftName("");
                      }}
                      aria-label="Cancel rename"
                      className="pb-key-chassis size-9 rounded inline-flex items-center justify-center"
                    >
                      <XIcon className="size-4" aria-hidden="true" />
                    </button>
                  </form>
                ) : (
                  <div>
                    <Link
                      href={`/projects/${project.id}`}
                      className="text-base font-bold text-[#F2F4EE] hover:text-[#C8FF2E] transition-colors block truncate"
                    >
                      {project.name}
                    </Link>
                    <p className="text-xs text-[#B8BEB2] mt-0.5 truncate">
                      {project.latestTitle
                        ? `${project.latestTitle} · ${project.fileCount} ${project.fileCount === 1 ? "file" : "files"}`
                        : "Initial build queued"}
                    </p>
                  </div>
                )}

                <div className="pt-2.5 border-t border-[#242823] flex items-center justify-between gap-2 font-mono text-[11px] text-[#858C80]">
                  <span className="truncate uppercase">
                    {formatDistanceToNow(project.updatedAt, {
                      addSuffix: true,
                    })}
                  </span>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {isConfirmingDelete ? (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            deleteProject.mutate({ id: project.id })
                          }
                          disabled={deleteProject.isPending}
                          className="px-2 py-1 rounded bg-[#EF4444]/20 border border-[#EF4444]/50 text-[#FCA5A5] text-[10px] font-bold uppercase hover:bg-[#EF4444]/30"
                        >
                          Confirm Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-1 rounded bg-[#0A0B0A] border border-[#2E322C] text-[#B8BEB2] text-[10px] uppercase"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(project.id);
                            setDraftName(project.name);
                            setConfirmDeleteId(null);
                          }}
                          aria-label={`Rename ${project.name}`}
                          className="size-8 rounded bg-[#0A0B0A] border border-[#2E322C] text-[#858C80] hover:text-[#F2F4EE] hover:border-[#3C423A] inline-flex items-center justify-center"
                        >
                          <PencilIcon className="size-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmDeleteId(project.id);
                            setEditingId(null);
                          }}
                          aria-label={`Delete ${project.name}`}
                          className="size-8 rounded bg-[#0A0B0A] border border-[#2E322C] text-[#858C80] hover:text-[#FCA5A5] hover:border-[#EF4444]/50 inline-flex items-center justify-center"
                        >
                          <Trash2Icon className="size-3.5" aria-hidden="true" />
                        </button>
                        <Link
                          href={`/projects/${project.id}`}
                          className="pl-2 font-bold text-[#C8FF2E] hover:underline uppercase"
                        >
                          Open →
                        </Link>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
