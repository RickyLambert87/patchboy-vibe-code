import { z } from "zod";
import { TRPCError } from "@trpc/server";

import { prisma } from "@/lib/db";
import { inngest } from "@/inngest/client";
import {
  CreditsExhaustedError,
  consumeCredits,
  refundCreditsForUser,
} from "@/lib/usage";
import { protectedProcedure, createTRPCRouter } from "@/trpc/init";

export const messagesRouter = createTRPCRouter({
  getMany: protectedProcedure
    .input(
      z.object({
        projectId: z.string().min(1, { message: "Project ID is required" }),
      }),
    )
    .query(async ({ input, ctx }) => {
      const existingProject = await prisma.project.findUnique({
        where: {
          id: input.projectId,
          userId: ctx.auth.userId,
        },
        select: { id: true },
      });

      if (!existingProject) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Project not found" });
      }

      const messages = await prisma.message.findMany({
        where: {
          projectId: existingProject.id,
        },
        include: {
          fragment: true,
        },
        orderBy: {
          createdAt: "asc",
        },
      });

      return messages;
    }),
  create: protectedProcedure
    .input(
      z.object({
        value: z
          .string()
          .trim()
          .min(1, { message: "Value is required" })
          .max(10000, { message: "Value is too long" }),
        projectId: z.string().min(1, { message: "Project ID is required" }),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      const existingProject = await prisma.project.findUnique({
        where: {
          id: input.projectId,
          userId: ctx.auth.userId,
        },
      });

      if (!existingProject) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Project not found" });
      }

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
        const createdMessage = await prisma.message.create({
          data: {
            projectId: existingProject.id,
            content: input.value,
            role: "USER",
            type: "RESULT",
          },
        });

        await inngest.send({
          name: "code-agent/run",
          data: {
            value: input.value,
            projectId: existingProject.id,
            messageId: createdMessage.id,
            userId: consumed.userId,
            hasProAccess: consumed.hasProAccess,
          },
        });

        return createdMessage;
      } catch (error) {
        await refundCreditsForUser(consumed.userId, consumed.hasProAccess);
        throw error;
      }
    }),
});
