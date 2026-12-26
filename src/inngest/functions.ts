import { z } from "zod";
import { Sandbox } from "@e2b/code-interpreter";
import {
  openai,
  createAgent,
  createTool,
  createNetwork,
  type Tool,
  type Message,
  createState,
} from "@inngest/agent-kit";

import { prisma } from "@/lib/db";
import { refundCreditsForUser } from "@/lib/usage";
import { FRAGMENT_TITLE_PROMPT, PROMPT, RESPONSE_PROMPT } from "@/prompt";

import { inngest } from "./client";
import {
  SANDBOX_TIMEOUT,
  TERMINAL_COMMAND_TIMEOUT_MS,
  type CodeAgentRunEventData,
} from "./types";
import {
  getBlockedCommandReason,
  getSandbox,
  lastAssistantTextMessageContent,
  parseAgentOutput,
  sanitizeSandboxReadPath,
  sanitizeSandboxWritePath,
} from "./utils";

interface AgentState {
  summary: string;
  files: Record<string, string>;
}

function extractSavedFiles(raw: unknown): Record<string, string> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {};
  }

  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof value === "string") {
      out[key] = value;
    }
  }
  return out;
}

export const codeAgentFunction = inngest.createFunction(
  {
    id: "code-agent",
    concurrency: [
      { key: "event.data.projectId", limit: 1 },
      { key: "event.data.userId", limit: 2 },
    ],
    onFailure: async ({ event, step }) => {
      const originalData = event.data.event.data as
        | CodeAgentRunEventData
        | undefined;
      const projectId = originalData?.projectId;

      if (!projectId) {
        return;
      }

      await step.run("save-failure-message", async () => {
        await prisma.message.create({
          data: {
            projectId,
            content:
              "Generation failed unexpectedly. Your credit has been refunded — please try again.",
            role: "ASSISTANT",
            type: "ERROR",
          },
        });
      });

      if (originalData.userId) {
        await step.run("refund-credit-on-failure", async () => {
          await refundCreditsForUser(
            originalData.userId!,
            Boolean(originalData.hasProAccess),
          );
        });
      }
    },
  },
  { event: "code-agent/run" },
  async ({ event, step }) => {
    const eventData = event.data as CodeAgentRunEventData;
    const templateName = process.env.E2B_TEMPLATE_NAME || "vibe-nextjs-test-2";
    const codeModel = process.env.OPENAI_CODE_MODEL || "gpt-4.1";
    const fastModel = process.env.OPENAI_FAST_MODEL || "gpt-4.1-mini";

    // Load latest fragment so follow-up prompts preserve and iterate on previous files
    const latestFragment = await step.run("get-latest-fragment", async () => {
      const fragment = await prisma.fragment.findFirst({
        where: {
          message: {
            projectId: eventData.projectId,
          },
        },
        orderBy: {
          createdAt: "desc",
        },
        select: {
          sandboxId: true,
          sandboxExpiresAt: true,
          files: true,
        },
      });

      if (!fragment) {
        return null;
      }

      return {
        sandboxId: fragment.sandboxId,
        sandboxExpiresAt: fragment.sandboxExpiresAt?.toISOString() ?? null,
        files: extractSavedFiles(fragment.files),
      };
    });

    const previousFiles = latestFragment?.files ?? {};

    const sandboxId = await step.run("get-or-create-sandbox", async () => {
      // Reuse existing live sandbox when still within its timeout window
      if (
        latestFragment?.sandboxId &&
        latestFragment.sandboxExpiresAt &&
        new Date(latestFragment.sandboxExpiresAt).getTime() > Date.now() + 60_000
      ) {
        try {
          const existing = await getSandbox(latestFragment.sandboxId);
          return existing.sandboxId;
        } catch {
          // Sandbox already terminated — fall through to create a hydrated replacement
        }
      }

      const sandbox = await Sandbox.create(templateName);
      await sandbox.setTimeout(SANDBOX_TIMEOUT);

      // Hydrate previously saved project files into the fresh sandbox
      for (const [filePath, content] of Object.entries(previousFiles)) {
        try {
          const safePath = sanitizeSandboxWritePath(filePath);
          await sandbox.files.write(safePath, content);
        } catch (err) {
          console.error(`Skipping unsafe hydrated path "${filePath}":`, err);
        }
      }

      return sandbox.sandboxId;
    });

    const previousMessages = await step.run(
      "get-previous-messages",
      async () => {
        const formattedMessages: Message[] = [];

        const messages = await prisma.message.findMany({
          where: {
            projectId: eventData.projectId,
            // Exclude the triggering prompt so network.run doesn't receive it twice
            ...(eventData.messageId
              ? { id: { not: eventData.messageId } }
              : {}),
          },
          orderBy: {
            createdAt: "desc",
          },
          take: 5,
        });

        for (const message of messages) {
          formattedMessages.push({
            type: "text",
            role: message.role === "ASSISTANT" ? "assistant" : "user",
            content: message.content,
          });
        }

        return formattedMessages.reverse();
      },
    );

    const state = createState<AgentState>(
      {
        summary: "",
        files: { ...previousFiles },
      },
      {
        messages: previousMessages,
      },
    );

    const codeAgent = createAgent<AgentState>({
      name: "code-agent",
      description: "An expert coding agent",
      system: PROMPT,
      model: openai({
        model: codeModel,
        defaultParameters: {
          temperature: 0.1,
        },
      }),
      tools: [
        createTool({
          name: "terminal",
          description: "Use the terminal to run safe workspace commands",
          parameters: z.object({
            command: z.string().min(1).max(2000),
          }),
          handler: async ({ command }, { step }) => {
            return await step?.run("terminal", async () => {
              const blockedReason = getBlockedCommandReason(command);
              if (blockedReason) {
                return `Error: ${blockedReason}`;
              }

              const buffers = { stdout: "", stderr: "" };

              try {
                const sandbox = await getSandbox(sandboxId);
                const result = await sandbox.commands.run(command, {
                  timeoutMs: TERMINAL_COMMAND_TIMEOUT_MS,
                  onStdout: (data: string) => {
                    buffers.stdout += data;
                  },
                  onStderr: (data: string) => {
                    buffers.stderr += data;
                  },
                });
                return result.stdout || buffers.stdout;
              } catch (e) {
                console.error(
                  `Command failed: ${e}\nstdout: ${buffers.stdout}\nstderr: ${buffers.stderr}`,
                );
                return `Command failed: ${e}\nstdout: ${buffers.stdout}\nstderr: ${buffers.stderr}`;
              }
            });
          },
        }),
        createTool({
          name: "createOrUpdateFiles",
          description: "Create or update files in the sandbox",
          parameters: z.object({
            files: z.array(
              z.object({
                path: z.string().min(1),
                content: z.string(),
              }),
            ),
          }),
          handler: async (
            { files },
            { step, network }: Tool.Options<AgentState>,
          ) => {
            const newFiles = await step?.run(
              "createOrUpdateFiles",
              async () => {
                try {
                  const updatedFiles = { ...(network.state.data.files || {}) };
                  const sandbox = await getSandbox(sandboxId);

                  for (const file of files) {
                    const safePath = sanitizeSandboxWritePath(file.path);
                    await sandbox.files.write(safePath, file.content);
                    updatedFiles[safePath] = file.content;
                  }

                  return updatedFiles;
                } catch (e) {
                  return `Error: ${e instanceof Error ? e.message : String(e)}`;
                }
              },
            );

            if (typeof newFiles === "object" && newFiles !== null) {
              network.state.data.files = newFiles;
            }

            return typeof newFiles === "string"
              ? newFiles
              : `Updated ${files.length} file(s).`;
          },
        }),
        createTool({
          name: "readFiles",
          description: "Read files from the sandbox",
          parameters: z.object({
            files: z.array(z.string().min(1)),
          }),
          handler: async ({ files }, { step }) => {
            return await step?.run("readFiles", async () => {
              try {
                const sandbox = await getSandbox(sandboxId);
                const contents = [];
                for (const file of files) {
                  const safePath = sanitizeSandboxReadPath(file);
                  const content = await sandbox.files.read(safePath);
                  contents.push({ path: file, content });
                }
                return JSON.stringify(contents);
              } catch (e) {
                return `Error: ${e instanceof Error ? e.message : String(e)}`;
              }
            });
          },
        }),
      ],
      lifecycle: {
        onResponse: async ({ result, network }) => {
          const lastAssistantMessageText =
            lastAssistantTextMessageContent(result);

          if (lastAssistantMessageText && network) {
            if (lastAssistantMessageText.includes("<task_summary>")) {
              network.state.data.summary = lastAssistantMessageText;
            }
          }

          return result;
        },
      },
    });

    const network = createNetwork<AgentState>({
      name: "coding-agent-network",
      agents: [codeAgent],
      maxIter: 15,
      defaultState: state,
      router: async ({ network }) => {
        const summary = network.state.data.summary;

        if (summary) {
          return;
        }

        return codeAgent;
      },
    });

    const result = await network.run(eventData.value, { state });

    const isError =
      !result.state.data.summary ||
      Object.keys(result.state.data.files || {}).length === 0;

    if (isError) {
      await step.run("save-error-result", async () => {
        await prisma.message.create({
          data: {
            projectId: eventData.projectId,
            content:
              "Something went wrong while generating your app. Your credit has been refunded — please try again.",
            role: "ASSISTANT",
            type: "ERROR",
          },
        });
      });

      if (eventData.userId) {
        await step.run("refund-credit-on-empty-result", async () => {
          await refundCreditsForUser(
            eventData.userId!,
            Boolean(eventData.hasProAccess),
          );
        });
      }

      return {
        url: null,
        title: "Error",
        files: result.state.data.files,
        summary: result.state.data.summary,
      };
    }

    const fragmentTitleGenerator = createAgent({
      name: "fragment-title-generator",
      description: "A fragment title generator",
      system: FRAGMENT_TITLE_PROMPT,
      model: openai({
        model: fastModel,
      }),
    });

    const responseGenerator = createAgent({
      name: "response-generator",
      description: "A response generator",
      system: RESPONSE_PROMPT,
      model: openai({
        model: fastModel,
      }),
    });

    const [{ output: fragmentTitleOutput }, { output: responseOutput }] =
      await Promise.all([
        fragmentTitleGenerator.run(result.state.data.summary),
        responseGenerator.run(result.state.data.summary),
      ]);

    const fragmentTitle = parseAgentOutput(fragmentTitleOutput, "App Update");
    const responseText = parseAgentOutput(
      responseOutput,
      "Here is the updated version of your app.",
    );

    const sandboxUrl = await step.run("get-sandbox-url", async () => {
      const sandbox = await getSandbox(sandboxId);
      const host = sandbox.getHost(3000);
      return `https://${host}`;
    });

    const sandboxExpiresAt = new Date(Date.now() + SANDBOX_TIMEOUT);

    await step.run("save-result", async () => {
      return await prisma.message.create({
        data: {
          projectId: eventData.projectId,
          content: responseText,
          role: "ASSISTANT",
          type: "RESULT",
          fragment: {
            create: {
              sandboxId,
              sandboxUrl,
              sandboxExpiresAt,
              title: fragmentTitle,
              files: result.state.data.files,
            },
          },
        },
      });
    });

    return {
      url: sandboxUrl,
      title: fragmentTitle,
      files: result.state.data.files,
      summary: result.state.data.summary,
    };
  },
);
