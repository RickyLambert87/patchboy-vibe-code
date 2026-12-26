"use client";

import Prism from "prismjs";
import { useEffect, useRef } from "react";
import "prismjs/components/prism-bash";
import "prismjs/components/prism-css";
import "prismjs/components/prism-javascript";
import "prismjs/components/prism-json";
import "prismjs/components/prism-jsx";
import "prismjs/components/prism-markdown";
import "prismjs/components/prism-markup";
import "prismjs/components/prism-tsx";
import "prismjs/components/prism-typescript";

import "./code-theme.css";

interface Props {
  code: string;
  lang: string;
}

const LANGUAGE_MAP: Record<string, string> = {
  ts: "typescript",
  tsx: "tsx",
  js: "javascript",
  mjs: "javascript",
  cjs: "javascript",
  jsx: "jsx",
  css: "css",
  json: "json",
  md: "markdown",
  mdx: "markdown",
  html: "markup",
  svg: "markup",
  xml: "markup",
  sh: "bash",
  bash: "bash",
  zsh: "bash",
};

export const CodeView = ({ code, lang }: Props) => {
  const codeRef = useRef<HTMLElement>(null);
  const normalizedLang = LANGUAGE_MAP[lang.toLowerCase()] ?? "none";

  useEffect(() => {
    if (codeRef.current && normalizedLang !== "none") {
      Prism.highlightElement(codeRef.current);
    }
  }, [code, normalizedLang]);

  return (
    <pre className="p-3 bg-transparent border-none rounded-none m-0 text-xs">
      <code
        key={`${normalizedLang}-${code.length}-${code.slice(0, 32)}`}
        ref={codeRef}
        className={`language-${normalizedLang}`}
      >
        {code}
      </code>
    </pre>
  );
};
