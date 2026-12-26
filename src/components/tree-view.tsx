"use client";

import { ChevronRightIcon, FileIcon, FolderIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { type TreeItem } from "@/types";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

interface TreeViewProps {
  data: TreeItem[];
  value?: string | null;
  onSelect?: (value: string) => void;
}

export const TreeView = ({ data, value, onSelect }: TreeViewProps) => {
  return (
    <div
      role="tree"
      aria-label="Project source files"
      className="h-full w-full overflow-y-auto bg-[#1A1C19] text-[#F2F4EE] p-2.5"
    >
      <ul className="space-y-1">
        {data.map((item, index) => (
          <TreeNodeItem
            key={
              Array.isArray(item)
                ? `folder-${item[0]}-${index}`
                : `file-${item}-${index}`
            }
            item={item}
            selectedValue={value}
            onSelect={onSelect}
            parentPath=""
          />
        ))}
      </ul>
    </div>
  );
};

interface TreeNodeItemProps {
  item: TreeItem;
  selectedValue?: string | null;
  onSelect?: (value: string) => void;
  parentPath: string;
}

const TreeNodeItem = ({
  item,
  selectedValue,
  onSelect,
  parentPath,
}: TreeNodeItemProps) => {
  const [name, ...items] = Array.isArray(item) ? item : [item];
  const currentPath = parentPath ? `${parentPath}/${name}` : name;

  if (!items.length) {
    const isSelected = selectedValue === currentPath;

    return (
      <li role="treeitem" aria-selected={isSelected}>
        <button
          type="button"
          onClick={() => onSelect?.(currentPath)}
          className={cn(
            "flex w-full min-h-9 items-center gap-2 rounded px-2.5 py-1.5 text-left font-mono text-xs border border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8FF2E]",
            isSelected
              ? "bg-[#C8FF2E]/12 border-[#C8FF2E]/40 text-[#C8FF2E] font-bold"
              : "text-[#B8BEB2] hover:bg-[#222521] hover:text-[#F2F4EE]",
          )}
        >
          <FileIcon className="size-3.5 shrink-0 opacity-75" aria-hidden="true" />
          <span className="truncate">{name}</span>
        </button>
      </li>
    );
  }

  return (
    <li role="treeitem" aria-selected={false} aria-expanded="true">
      <Collapsible
        className="group/collapsible [&[data-state=open]>button>svg:first-child]:rotate-90"
        defaultOpen
      >
        <CollapsibleTrigger asChild>
          <button
            type="button"
            className="flex w-full min-h-8 items-center gap-1.5 rounded px-2 py-1 text-left font-mono text-[11px] font-bold uppercase tracking-wider text-[#858C80] hover:bg-[#222521] hover:text-[#F2F4EE] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8FF2E]"
          >
            <ChevronRightIcon
              className="size-3.5 shrink-0 transition-transform"
              aria-hidden="true"
            />
            <FolderIcon
              className="size-3.5 shrink-0 opacity-75"
              aria-hidden="true"
            />
            <span className="truncate">{name}</span>
          </button>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <ul
            role="group"
            className="ml-3 mt-1 space-y-1 border-l border-[#2E322C] pl-2"
          >
            {items.map((subItem, index) => (
              <TreeNodeItem
                key={
                  Array.isArray(subItem)
                    ? `folder-${subItem[0]}-${index}`
                    : `file-${subItem}-${index}`
                }
                item={subItem}
                selectedValue={selectedValue}
                onSelect={onSelect}
                parentPath={currentPath}
              />
            ))}
          </ul>
        </CollapsibleContent>
      </Collapsible>
    </li>
  );
};
