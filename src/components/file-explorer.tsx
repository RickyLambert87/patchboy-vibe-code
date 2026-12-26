"use client";

import { toast } from "sonner";
import { CopyCheckIcon, CopyIcon } from "lucide-react";
import {
  useState,
  useMemo,
  useCallback,
  useEffect,
  useRef,
  Fragment,
} from "react";

import { Hint } from "@/components/hint";
import { useIsMobile } from "@/hooks/use-mobile";
import { Button } from "@/components/ui/button";
import { CodeView } from "@/components/code-view";
import { convertFilesToTreeItems } from "@/lib/utils";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbEllipsis,
} from "@/components/ui/breadcrumb";

import { TreeView } from "./tree-view";

type FileCollection = Record<string, string>;

function getLanguageFromExtension(filename: string): string {
  const extension = filename.split(".").pop()?.toLowerCase();
  return extension || "text";
}

function hasFile(files: FileCollection, filePath: string | null): filePath is string {
  return Boolean(
    filePath !== null && Object.prototype.hasOwnProperty.call(files, filePath),
  );
}

interface FileBreadcrumbProps {
  filePath: string;
}

const FileBreadcrumb = ({ filePath }: FileBreadcrumbProps) => {
  const pathSegments = filePath.split("/").filter(Boolean);
  const maxSegments = 4;

  const renderBreadcrumbItems = () => {
    if (pathSegments.length <= maxSegments) {
      return pathSegments.map((segment, index) => {
        const isLast = index === pathSegments.length - 1;

        return (
          <Fragment key={`${segment}-${index}`}>
            <BreadcrumbItem>
              {isLast ? (
                <BreadcrumbPage className="font-medium">
                  {segment}
                </BreadcrumbPage>
              ) : (
                <span className="text-muted-foreground">{segment}</span>
              )}
            </BreadcrumbItem>
            {!isLast && <BreadcrumbSeparator />}
          </Fragment>
        );
      });
    }

    const firstSegment = pathSegments[0];
    const lastSegment = pathSegments[pathSegments.length - 1];

    return (
      <>
        <BreadcrumbItem>
          <span className="text-muted-foreground">{firstSegment}</span>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbEllipsis />
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage className="font-medium">{lastSegment}</BreadcrumbPage>
        </BreadcrumbItem>
      </>
    );
  };

  return (
    <Breadcrumb>
      <BreadcrumbList>{renderBreadcrumbItems()}</BreadcrumbList>
    </Breadcrumb>
  );
};

interface FileExplorerProps {
  files: FileCollection;
}

export const FileExplorer = ({ files }: FileExplorerProps) => {
  const isMobile = useIsMobile();
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [selectedFile, setSelectedFile] = useState<string | null>(() => {
    const fileKeys = Object.keys(files).sort();
    return fileKeys.length > 0 ? fileKeys[0] : null;
  });

  // Keep selectedFile valid when the user switches to a different fragment
  useEffect(() => {
    if (!hasFile(files, selectedFile)) {
      const fileKeys = Object.keys(files).sort();
      setSelectedFile(fileKeys.length > 0 ? fileKeys[0] : null);
    }
  }, [files, selectedFile]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const treeData = useMemo(() => {
    return convertFilesToTreeItems(files);
  }, [files]);

  const handleFileSelect = useCallback(
    (filePath: string) => {
      if (hasFile(files, filePath)) {
        setSelectedFile(filePath);
      }
    },
    [files],
  );

  const handleCopy = useCallback(async () => {
    if (!hasFile(files, selectedFile)) return;
    try {
      await navigator.clipboard.writeText(files[selectedFile]);
      setCopied(true);
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      toast.error("Unable to copy to clipboard in this browser context.");
    }
  }, [selectedFile, files]);

  return (
    <ResizablePanelGroup
      direction={isMobile ? "vertical" : "horizontal"}
      className="h-full"
    >
      <ResizablePanel
        defaultSize={isMobile ? 35 : 30}
        minSize={20}
        className="bg-sidebar min-h-0"
      >
        <TreeView
          data={treeData}
          value={selectedFile}
          onSelect={handleFileSelect}
        />
      </ResizablePanel>
      <ResizableHandle className="hover:bg-primary transition-colors" />
      <ResizablePanel
        defaultSize={isMobile ? 65 : 70}
        minSize={40}
        className="min-h-0"
      >
        {hasFile(files, selectedFile) ? (
          <div className="h-full w-full flex flex-col min-h-0">
            <div className="border-b bg-sidebar px-4 py-2 flex justify-between items-center gap-x-2">
              <FileBreadcrumb filePath={selectedFile} />
              <Hint text={copied ? "Copied" : "Copy to clipboard"} side="bottom">
                <Button
                  variant="outline"
                  size="icon"
                  className="ml-auto"
                  onClick={handleCopy}
                  disabled={copied}
                  aria-label="Copy file contents"
                >
                  {copied ? (
                    <CopyCheckIcon aria-hidden="true" />
                  ) : (
                    <CopyIcon aria-hidden="true" />
                  )}
                </Button>
              </Hint>
            </div>
            <div className="flex-1 overflow-auto min-h-0">
              <CodeView
                code={files[selectedFile]}
                lang={getLanguageFromExtension(selectedFile)}
              />
            </div>
          </div>
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground p-4">
            Select a file to view its contents
          </div>
        )}
      </ResizablePanel>
    </ResizablePanelGroup>
  );
};
