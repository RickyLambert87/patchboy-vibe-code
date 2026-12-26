export const SANDBOX_TIMEOUT = 60_000 * 30; // 30 minutes in ms
export const TERMINAL_COMMAND_TIMEOUT_MS = 60_000; // 60 seconds per shell command

export interface CodeAgentRunEventData {
  value: string;
  projectId: string;
  messageId?: string;
  userId?: string;
  hasProAccess?: boolean;
}
