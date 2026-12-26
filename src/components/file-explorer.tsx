"use client";

import { toast } from "sonner";
import { CopyCheckIcon, CopyIcon, DownloadIcon } from "lucide-react";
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
import { CodeView } from "@/components/code-view";
import { convertFilesToTreeItems } from "@/lib/utils";
import { downloadFilesAsZip } from "@/lib/zip";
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

function hasFile(
  files: FileCollection,
  filePath: string | null,
): filePath is string {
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
                <BreadcrumbPage className="font-mono text-xs font-bold text-[#F2F4EE]">
                  {segment}
                </BreadcrumbPage>
              ) : (
                <span className="font-mono text-xs text-[#858C80]">
                  {segment}
                </span>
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
          <span className="font-mono text-xs text-[#858C80]">
            {firstSegment}
          </span>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbEllipsis />
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage className="font-mono text-xs font-bold text-[#F2F4EE]">
            {lastSegment}
          </BreadcrumbPage>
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
  projectName?: string;
}

export const FileExplorer = ({
  files,
  projectName = "patchbay-app",
}: FileExplorerProps) => {
  const isMobile = useIsMobile();
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [selectedFile, setSelectedFile] = useState<string | null>(() => {
    const fileKeys = Object.keys(files).sort();
    return fileKeys.length > 0 ? fileKeys[0] : null;
  });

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

  const handleDownloadZip = useCallback(() => {
    try {
      downloadFilesAsZip(files, projectName);
      toast.success("Downloaded project source as ZIP.");
    } catch {
      toast.error("Unable to package ZIP archive.");
    }
  }, [files, projectName]);

  return (
    <ResizablePanelGroup
      direction={isMobile ? "vertical" : "horizontal"}
      className="h-full"
    >
      <ResizablePanel
        defaultSize={isMobile ? 35 : 28}
        minSize={20}
        className="bg-[#1A1C19] min-h-0"
      >
        <TreeView
          data={treeData}
          value={selectedFile}
          onSelect={handleFileSelect}
        />
      </ResizablePanel>
      <ResizableHandle className="bg-[#2E322C] hover:bg-[#C8FF2E] transition-colors" />
      <ResizablePanel
        defaultSize={isMobile ? 65 : 72}
        minSize={40}
        className="min-h-0 bg-[#0A0B0A]"
      >
        {hasFile(files, selectedFile) ? (
          <div className="h-full w-full flex flex-col min-h-0">
            <div className="border-b border-[#2E322C] bg-[#161815] px-4 py-2 flex justify-between items-center gap-x-2">
              <FileBreadcrumb filePath={selectedFile} />
              <div className="ml-auto flex items-center gap-1.5">
                <Hint text="Download all files as ZIP" side="bottom">
                  <button
                    type="button"
                    onClick={handleDownloadZip}
                    aria-label="Download project as ZIP"
                    className="pb-key-chassis min-h-8 px-2.5 rounded font-mono text-[11px] font-bold uppercase tracking-wider inline-flex items-center gap-1.5"
                  >
                    <DownloadIcon className="size-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">ZIP</span>
                  </button>
                </Hint>
                <Hint
                  text={copied ? "Copied" : "Copy to clipboard"}
                  side="bottom"
                >
                  <button
                    type="button"
                    onClick={handleCopy}
                    disabled={copied}
                    aria-label="Copy file contents"
                    className="pb-key-chassis min-h-8 px-2.5 rounded font-mono text-[11px] font-bold uppercase tracking-wider inline-flex items-center gap-1.5"
                  >
                    {copied ? (
                      <CopyCheckIcon
                        className="size-3.5 text-[#C8FF2E]"
                        aria-hidden="true"
                      />
                    ) : (
                      <CopyIcon className="size-3.5" aria-hidden="true" />
                    )}
                    <span className="hidden sm:inline">
                      {copied ? "Copied" : "Copy"}
                    </span>
                  </button>
                </Hint>
              </div>
            </div>
            <div className="flex-1 overflow-auto min-h-0">
              <CodeView
                code={files[selectedFile]}
                lang={getLanguageFromExtension(selectedFile)}
              />
            </div>
          </div>
        ) : (
          <div className="flex h-full items-center justify-center font-mono text-xs uppercase tracking-wider text-[#858C80] p-4">
            Select a file to inspect its source
          </div>
        )}
      </ResizablePanel>
    </ResizablePanelGroup>
  );
};
