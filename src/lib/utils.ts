import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

import { type TreeItem } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const ALLOWED_SANDBOX_HOST_SUFFIXES = [".e2b.app", ".e2b.dev"];

/**
 * Validates that a sandbox preview URL uses HTTPS on an expected E2B host.
 */
export function isSafeSandboxUrl(rawUrl: string | null | undefined): boolean {
  if (!rawUrl) return false;

  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:") return false;
    return ALLOWED_SANDBOX_HOST_SUFFIXES.some((suffix) =>
      parsed.hostname.endsWith(suffix),
    );
  } catch {
    return false;
  }
}

/**
 * Convert a record of files to a tree structure.
 * @param files - Record of file paths to content
 * @returns Tree structure for TreeView component
 *
 * @example
 * Input: { "src/Button.tsx": "...", "README.md": "..." }
 * Output: [["src", "Button.tsx"], "README.md"]
 */
export function convertFilesToTreeItems(
  files: Record<string, string>,
): TreeItem[] {
  const rawPaths = Object.keys(files);
  if (rawPaths.length === 0) {
    return [];
  }

  interface TreeNode {
    [key: string]: TreeNode | null;
  }

  const tree: TreeNode = {};
  const sortedPaths = rawPaths.sort();

  for (const filePath of sortedPaths) {
    const parts = filePath.split("/").filter(Boolean);
    if (parts.length === 0) continue;

    let current = tree;

    for (let i = 0; i < parts.length - 1; i++) {
      const part = parts[i];
      if (!current[part] || current[part] === null) {
        current[part] = {};
      }
      current = current[part] as TreeNode;
    }

    const fileName = parts[parts.length - 1];
    current[fileName] = null;
  }

  function convertNode(node: TreeNode): TreeItem[] {
    const entries = Object.entries(node);
    const folders: TreeItem[] = [];
    const leafFiles: TreeItem[] = [];

    for (const [key, value] of entries) {
      if (value === null) {
        leafFiles.push(key);
      } else {
        const subTree = convertNode(value);
        folders.push([key, ...subTree]);
      }
    }

    return [...folders, ...leafFiles];
  }

  return convertNode(tree);
}
