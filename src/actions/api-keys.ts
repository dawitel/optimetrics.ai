"use server";

import prisma from "@/lib/db";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { randomBytes } from "crypto";
import logger from "@/lib/logger";

export async function generateApiKey(
  name: string,
): Promise<{ success: boolean; data?: any; error?: string }> {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });
    const userId = session?.user.id;

    if (!userId) {
      logger.error("[generateApiKey] No valid user ID provided", { userId });
      return { success: false, error: "User not authenticated" };
    }

    const apiKey = `sk_${randomBytes(32).toString("hex")}`;

    const newKey = await prisma.apiKey.create({
      data: {
        userId,
        name,
        key: apiKey,
      },
    });

    logger.info("[generateApiKey] API key generated successfully", { userId });
    return { success: true, data: newKey };
  } catch (error) {
    logger.error("[generateApiKey] Failed to generate API key", { error });
    return { success: false, error: "Failed to generate API key" };
  }
}

export async function getApiKeys(): Promise<{
  success: boolean;
  data?: any;
  error?: string;
}> {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });
    const userId = session?.user.id;

    if (!userId) {
      logger.error("[getApiKeys] No valid user ID provided", { userId });
      return { success: false, error: "User not authenticated" };
    }

    const keys = await prisma.apiKey.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    return { success: true, data: keys };
  } catch (error) {
    logger.error("[getApiKeys] Failed to fetch API keys", { error });
    return { success: false, error: "Failed to fetch API keys" };
  }
}

export async function toggleApiKeyStatus(
  id: string,
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });
    const userId = session?.user.id;

    if (!userId) {
      logger.error("[toggleApiKeyStatus] No valid user ID provided", {
        userId,
      });
      return { success: false, error: "User not authenticated" };
    }

    const key = await prisma.apiKey.findUnique({
      where: { id, userId },
    });

    if (!key) {
      return { success: false, error: "API key not found" };
    }

    await prisma.apiKey.update({
      where: { id },
      data: { active: !key.active },
    });

    logger.info("[toggleApiKeyStatus] API key status toggled", { userId, id });
    return { success: true };
  } catch (error) {
    logger.error("[toggleApiKeyStatus] Failed to toggle API key status", {
      error,
    });
    return { success: false, error: "Failed to toggle API key status" };
  }
}

export async function revokeApiKey(
  id: string,
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });
    const userId = session?.user.id;

    if (!userId) {
      logger.error("[revokeApiKey] No valid user ID provided", { userId });
      return { success: false, error: "User not authenticated" };
    }

    await prisma.apiKey.delete({
      where: { id, userId },
    });

    logger.info("[revokeApiKey] API key revoked", { userId, id });
    return { success: true };
  } catch (error) {
    logger.error("[revokeApiKey] Failed to revoke API key", { error });
    return { success: false, error: "Failed to revoke API key" };
  }
}

export async function updateLastUsed(key: string): Promise<void> {
  try {
    await prisma.apiKey.update({
      where: { key },
      data: { lastUsed: new Date() },
    });
  } catch (error) {
    logger.error("[updateLastUsed] Failed to update last used timestamp", {
      error,
    });
  }
}
