import path from "path";
import { Sandbox } from "@e2b/code-interpreter";
import { AgentResult, Message, TextMessage } from "@inngest/agent-kit";

import { SANDBOX_TIMEOUT } from "./types";

const SANDBOX_ROOT = "/home/user";

const PROTECTED_WRITE_PATHS = new Set([
  "package.json",
  "package-lock.json",
  ".env",
  ".env.local",
  ".env.production",
  "next.config.ts",
  "next.config.mjs",
  "next.config.js",
]);

const BLOCKED_COMMAND_PATTERNS: RegExp[] = [
  /\b(?:npm\s+run\s+(?:dev|build|start)|next\s+(?:dev|build|start))\b/i,
  /\brm\s+-[a-z]*r[a-z]*f[a-z]*\s+\/(?:\s|$)/i,
  /\b(?:curl|wget)\b[^|]*\|\s*(?:sh|bash|zsh)\b/i,
  /\b(?:mkfs|dd\s+if=|shutdown|reboot)\b/i,
];

export async function getSandbox(sandboxId: string) {
  const sandbox = await Sandbox.connect(sandboxId);
  await sandbox.setTimeout(SANDBOX_TIMEOUT);
  return sandbox;
}

export function sanitizeSandboxWritePath(rawPath: string): string {
  if (!rawPath || rawPath.includes("\0")) {
    throw new Error("Invalid file path");
  }

  const trimmed = rawPath.trim().replace(/^\/+/, "");
  const normalized = path.posix.normalize(trimmed);

  if (
    !normalized ||
    normalized === "." ||
    normalized.startsWith("..") ||
    path.posix.isAbsolute(normalized)
  ) {
    throw new Error(`Unsafe file path blocked: ${rawPath}`);
  }

  const resolved = path.posix.resolve(SANDBOX_ROOT, normalized);
  if (resolved !== SANDBOX_ROOT && !resolved.startsWith(`${SANDBOX_ROOT}/`)) {
    throw new Error(`Path escapes sandbox workspace: ${rawPath}`);
  }

  if (PROTECTED_WRITE_PATHS.has(normalized)) {
    throw new Error(
      `Direct modification of ${normalized} is restricted; use the terminal tool for packages.`,
    );
  }

  return normalized;
}

export function sanitizeSandboxReadPath(rawPath: string): string {
  if (!rawPath || rawPath.includes("\0")) {
    throw new Error("Invalid file path");
  }

  const trimmed = rawPath.trim();
  const candidate = trimmed.startsWith("@/")
    ? path.posix.join(SANDBOX_ROOT, trimmed.slice(2))
    : path.posix.isAbsolute(trimmed)
      ? trimmed
      : path.posix.join(SANDBOX_ROOT, trimmed);

  const resolved = path.posix.resolve(candidate);
  if (resolved !== SANDBOX_ROOT && !resolved.startsWith(`${SANDBOX_ROOT}/`)) {
    throw new Error(`Read path escapes sandbox workspace: ${rawPath}`);
  }

  return resolved;
}

export function getBlockedCommandReason(command: string): string | null {
  for (const pattern of BLOCKED_COMMAND_PATTERNS) {
    if (pattern.test(command)) {
      return "Command is blocked by sandbox safety rules.";
    }
  }
  return null;
}

export function lastAssistantTextMessageContent(result: AgentResult) {
  const lastAssistantTextMessageIndex = result.output.findLastIndex(
    (message) => message.role === "assistant",
  );

  const message = result.output[lastAssistantTextMessageIndex] as
    | TextMessage
    | undefined;

  return message?.content
    ? typeof message.content === "string"
      ? message.content
      : message.content.map((c) => c.text).join("")
    : undefined;
}

export const parseAgentOutput = (
  value: Message[],
  fallback = "Fragment",
): string => {
  const output = value?.[0];

  if (!output || output.type !== "text") {
    return fallback;
  }

  if (Array.isArray(output.content)) {
    const joined = output.content
      .map((part) => (typeof part === "string" ? part : part.text ?? ""))
      .join("")
      .trim();
    return joined || fallback;
  }

  return output.content.trim() || fallback;
};
