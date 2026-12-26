import { auth } from "@clerk/nextjs/server";
import { RateLimiterPrisma, type RateLimiterRes } from "rate-limiter-flexible";

import { prisma } from "@/lib/db";

export const FREE_POINTS = 2;
export const PRO_POINTS = 100;
const DURATION = 30 * 24 * 60 * 60; // 30 days
const GENERATION_COST = 1;

export class CreditsExhaustedError extends Error {
  public readonly msBeforeNext: number;

  constructor(msBeforeNext = 0) {
    super("You have run out of credits");
    this.name = "CreditsExhaustedError";
    this.msBeforeNext = msBeforeNext;
  }
}

function isRateLimiterRes(value: unknown): value is RateLimiterRes {
  return (
    typeof value === "object" &&
    value !== null &&
    "msBeforeNext" in value &&
    "remainingPoints" in value
  );
}

export function createUsageTrackerForPlan(hasProAccess: boolean) {
  return new RateLimiterPrisma({
    storeClient: prisma,
    tableName: "Usage",
    points: hasProAccess ? PRO_POINTS : FREE_POINTS,
    duration: DURATION,
  });
}

export async function getUsageTracker() {
  const { has } = await auth();
  const hasProAccess = has({ plan: "pro" });
  return createUsageTrackerForPlan(hasProAccess);
}

export async function consumeCredits() {
  const { userId, has } = await auth();

  if (!userId) {
    throw new Error("User not authenticated");
  }

  const hasProAccess = has({ plan: "pro" });
  const usageTracker = createUsageTrackerForPlan(hasProAccess);

  try {
    const result = await usageTracker.consume(userId, GENERATION_COST);
    return { result, userId, hasProAccess };
  } catch (error) {
    if (isRateLimiterRes(error)) {
      throw new CreditsExhaustedError(error.msBeforeNext);
    }
    throw error;
  }
}

export async function refundCreditsForUser(
  userId: string,
  hasProAccess: boolean,
) {
  const usageTracker = createUsageTrackerForPlan(hasProAccess);
  try {
    await usageTracker.reward(userId, GENERATION_COST);
  } catch (error) {
    console.error("Failed to refund credit for user:", userId, error);
  }
}

export async function getUsageStatus() {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("User not authenticated");
  }

  const usageTracker = await getUsageTracker();
  const result = await usageTracker.get(userId);
  return result;
}
