"use client";

import { format } from "date-fns";
import { AlertTriangleIcon, ArrowRightIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { Fragment, MessageRole, MessageType } from "@/generated/prisma";

interface UserMessageProps {
  content: string;
  createdAt: Date;
}

const UserMessage = ({ content, createdAt }: UserMessageProps) => {
  return (
    <div className="px-3 pb-3.5">
      <div className="rounded-lg bg-[#222521] border border-[#2E322C] border-l-[3px] border-l-[#C8FF2E] px-3.5 py-2.5">
        <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-[#858C80] mb-1.5">
          <span>Input · You</span>
          <span className="tabular-nums">{format(createdAt, "HH:mm")}</span>
        </div>
        <p className="text-sm text-[#F2F4EE] whitespace-pre-wrap break-words leading-relaxed">
          {content}
        </p>
      </div>
    </div>
  );
};

interface FragmentCardProps {
  fragment: Fragment;
  isActiveFragment: boolean;
  onFragmentClick: (fragment: Fragment) => void;
}

const FragmentCard = ({
  fragment,
  isActiveFragment,
  onFragmentClick,
}: FragmentCardProps) => {
  const fileCount =
    fragment.files &&
    typeof fragment.files === "object" &&
    !Array.isArray(fragment.files)
      ? Object.keys(fragment.files as Record<string, unknown>).length
      : 0;

  return (
    <button
      type="button"
      onClick={() => onFragmentClick(fragment)}
      className={cn(
        "w-full rounded-lg border p-3 bg-[#0A0B0A] text-left flex items-center justify-between gap-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8FF2E]",
        isActiveFragment
          ? "border-[#C8FF2E] shadow-[inset_0_0_0_1px_rgba(200,255,46,0.25)]"
          : "border-[#3C423A] hover:border-[#C8FF2E]/70",
      )}
    >
      <div className="min-w-0">
        <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#C8FF2E]">
          {isActiveFragment ? "Snap · Active" : "Snap · Saved"}
        </div>
        <div className="text-sm font-bold text-[#F2F4EE] truncate mt-0.5">
          {fragment.title}
        </div>
        <div className="font-mono text-[11px] text-[#858C80] mt-0.5 tabular-nums">
          {fileCount} {fileCount === 1 ? "file" : "files"} · HTTPS sandbox
        </div>
      </div>
      <ArrowRightIcon
        className={cn(
          "size-4 shrink-0 transition-transform",
          isActiveFragment ? "text-[#C8FF2E]" : "text-[#858C80]",
        )}
        aria-hidden="true"
      />
    </button>
  );
};

interface AssistantMessageProps {
  content: string;
  fragment: Fragment | null;
  createdAt: Date;
  isActiveFragment: boolean;
  onFragmentClick: (fragment: Fragment) => void;
  type: MessageType;
}

const AssistantMessage = ({
  content,
  fragment,
  createdAt,
  isActiveFragment,
  onFragmentClick,
  type,
}: AssistantMessageProps) => {
  if (type === "ERROR") {
    return (
      <div className="px-3 pb-3.5">
        <div
          role="alert"
          className="rounded-lg border border-[#EF4444]/45 bg-[#1C1111] p-3.5 space-y-2"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#FCA5A5]">
              <AlertTriangleIcon className="size-3.5" aria-hidden="true" />
              Signal Interrupted
            </span>
            <span className="px-2 py-0.5 rounded font-mono text-[10px] font-bold uppercase bg-[#EF4444]/15 text-[#FCA5A5] border border-[#EF4444]/30">
              Credit Refunded
            </span>
          </div>
          <p className="text-xs text-[#FCA5A5]/90 leading-relaxed">{content}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col px-3 pb-4 gap-2.5">
      <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-[#858C80]">
        <span className="text-[#C8FF2E] font-bold">◆ Patchbay</span>
        <span className="tabular-nums">{format(createdAt, "HH:mm")}</span>
      </div>
      <p className="text-sm text-[#B8BEB2] leading-relaxed whitespace-pre-wrap break-words">
        {content}
      </p>
      {fragment && type === "RESULT" && (
        <FragmentCard
          fragment={fragment}
          isActiveFragment={isActiveFragment}
          onFragmentClick={onFragmentClick}
        />
      )}
    </div>
  );
};

interface MessageCardProps {
  content: string;
  role: MessageRole;
  fragment: Fragment | null;
  createdAt: Date;
  isActiveFragment: boolean;
  onFragmentClick: (fragment: Fragment) => void;
  type: MessageType;
}

export const MessageCard = ({
  content,
  role,
  fragment,
  createdAt,
  isActiveFragment,
  onFragmentClick,
  type,
}: MessageCardProps) => {
  if (role === "ASSISTANT") {
    return (
      <AssistantMessage
        content={content}
        fragment={fragment}
        createdAt={createdAt}
        isActiveFragment={isActiveFragment}
        onFragmentClick={onFragmentClick}
        type={type}
      />
    );
  }

  return <UserMessage content={content} createdAt={createdAt} />;
};
