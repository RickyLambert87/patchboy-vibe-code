import { z } from "zod";
import { Sandbox } from "@e2b/code-interpreter";
import { generateSlug } from "random-word-slugs";
import { TRPCError } from "@trpc/server";

import { prisma } from "@/lib/db";
import { inngest } from "@/inngest/client";
import { SANDBOX_TIMEOUT } from "@/inngest/types";
import { sanitizeSandboxWritePath } from "@/inngest/utils";
import {
  CreditsExhaustedError,
  consumeCredits,
  refundCreditsForUser,
} from "@/lib/usage";
import { protectedProcedure, createTRPCRouter } from "@/trpc/init";

function extractSavedFiles(raw: unknown): Record<string, string> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {};
  }

  const files: Record<string, string> = {};
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof value === "string") {
      files[key] = value;
    }
  }
  return files;
}

export const projectsRouter = createTRPCRouter({
  getOne: protectedProcedure
    .input(
      z.object({
        id: z.string().min(1, { message: "Id is required" }),
      }),
    )
    .query(async ({ input, ctx }) => {
      const existingProject = await prisma.project.findUnique({
        where: {
          id: input.id,
          userId: ctx.auth.userId,
        },
      });

      if (!existingProject) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Project not found" });
      }

      return existingProject;
    }),
  getMany: protectedProcedure.query(async ({ ctx }) => {
    const projects = await prisma.project.findMany({
      where: {
        userId: ctx.auth.userId,
      },
      orderBy: {
        updatedAt: "desc",
      },
      include: {
        messages: {
          orderBy: {
            createdAt: "desc",
          },
          take: 1,
          select: {
            role: true,
            type: true,
            fragment: {
              select: {
                title: true,
                sandboxExpiresAt: true,
                files: true,
              },
            },
          },
        },
      },
    });

    return projects.map((project) => {
      const latestMessage = project.messages[0] ?? null;
      const latestFragment = latestMessage?.fragment ?? null;
      const fileCount = latestFragment
        ? Object.keys(extractSavedFiles(latestFragment.files)).length
        : 0;

      return {
        id: project.id,
        name: project.name,
        createdAt: project.createdAt,
        updatedAt: project.updatedAt,
        latestTitle: latestFragment?.title ?? null,
        latestMessageRole: latestMessage?.role ?? null,
        latestMessageType: latestMessage?.type ?? null,
        sandboxExpiresAt: latestFragment?.sandboxExpiresAt ?? null,
        fileCount,
      };
    });
  }),
  create: protectedProcedure
    .input(
      z.object({
        value: z
          .string()
          .trim()
          .min(1, { message: "Value is required" })
          .max(10000, { message: "Value is too long" }),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      let consumed: Awaited<ReturnType<typeof consumeCredits>>;

      try {
        consumed = await consumeCredits();
      } catch (error) {
        if (error instanceof CreditsExhaustedError) {
          throw new TRPCError({
            code: "TOO_MANY_REQUESTS",
            message: error.message,
          });
        }
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Unable to verify credits right now. Please try again.",
        });
      }

      try {
        const createdProject = await prisma.project.create({
          data: {
            userId: ctx.auth.userId,
            name: generateSlug(2, {
              format: "kebab",
            }),
            messages: {
              create: {
                content: input.value,
                role: "USER",
                type: "RESULT",
              },
            },
          },
          include: {
            messages: {
              select: { id: true },
              take: 1,
            },
          },
        });

        await inngest.send({
          name: "code-agent/run",
          data: {
            value: input.value,
            projectId: createdProject.id,
            messageId: createdProject.messages[0]?.id,
            userId: consumed.userId,
            hasProAccess: consumed.hasProAccess,
          },
        });

        return createdProject;
      } catch (error) {
        await refundCreditsForUser(consumed.userId, consumed.hasProAccess);
        throw error;
      }
    }),
  rename: protectedProcedure
    .input(
      z.object({
        id: z.string().min(1, { message: "Id is required" }),
        name: z
          .string()
          .trim()
          .min(1, { message: "Project name is required" })
          .max(80, { message: "Project name is too long" }),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      const existing = await prisma.project.findUnique({
        where: {
          id: input.id,
          userId: ctx.auth.userId,
        },
        select: { id: true },
      });

      if (!existing) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Project not found" });
      }

      return prisma.project.update({
        where: {
          id: existing.id,
        },
        data: {
          name: input.name,
        },
      });
    }),
  delete: protectedProcedure
    .input(
      z.object({
        id: z.string().min(1, { message: "Id is required" }),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      const existing = await prisma.project.findUnique({
        where: {
          id: input.id,
          userId: ctx.auth.userId,
        },
        select: { id: true },
      });

      if (!existing) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Project not found" });
      }

      await prisma.project.delete({
        where: {
          id: existing.id,
        },
      });

      return { id: existing.id };
    }),
  wakeSandbox: protectedProcedure
    .input(
      z.object({
        fragmentId: z.string().min(1, { message: "Fragment ID is required" }),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      const fragment = await prisma.fragment.findFirst({
        where: {
          id: input.fragmentId,
          message: {
            project: {
              userId: ctx.auth.userId,
            },
          },
        },
      });

      if (!fragment) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Preview snapshot not found",
        });
      }

      const templateName = process.env.E2B_TEMPLATE_NAME || "vibe-nextjs-test-2";
      const savedFiles = extractSavedFiles(fragment.files);

      try {
        const sandbox = await Sandbox.create(templateName);
        await sandbox.setTimeout(SANDBOX_TIMEOUT);

        for (const [filePath, content] of Object.entries(savedFiles)) {
          try {
            const safePath = sanitizeSandboxWritePath(filePath);
            await sandbox.files.write(safePath, content);
          } catch (err) {
            console.error(`Skipping unsafe file during wake "${filePath}":`, err);
          }
        }

        const host = sandbox.getHost(3000);
        const sandboxUrl = `https://${host}`;
        const sandboxExpiresAt = new Date(Date.now() + SANDBOX_TIMEOUT);

        return await prisma.fragment.update({
          where: { id: fragment.id },
          data: {
            sandboxId: sandbox.sandboxId,
            sandboxUrl,
            sandboxExpiresAt,
          },
        });
      } catch (error) {
        console.error("Failed to wake sandbox:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message:
            "Unable to wake sandbox right now. Check your E2B configuration and try again.",
        });
      }
    }),
});
