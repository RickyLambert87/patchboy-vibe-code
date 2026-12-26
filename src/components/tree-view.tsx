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
      aria-label="Project files"
      className="h-full w-full overflow-y-auto bg-sidebar text-sidebar-foreground p-2"
    >
      <ul className="space-y-0.5">
        {data.map((item, index) => (
          <TreeNodeItem
            key={Array.isArray(item) ? `folder-${item[0]}-${index}` : `file-${item}-${index}`}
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
            "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            isSelected &&
              "bg-sidebar-accent text-sidebar-accent-foreground font-medium",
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
            className="flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-left text-xs font-medium transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
            className="ml-3.5 mt-0.5 space-y-0.5 border-l border-sidebar-border pl-2"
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
