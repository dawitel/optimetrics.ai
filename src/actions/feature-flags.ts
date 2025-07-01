"use server";

import prisma from "@/lib/db";

export async function getFeatureFlag(
  name: string,
): Promise<{ enabled: boolean; error?: string }> {
  try {
    const featureFlag = await prisma.featureFlag.findUnique({
      where: { name },
      select: { enabled: true },
    });

    if (!featureFlag) {
      return { enabled: false, error: `Feature flag "${name}" not found` };
    }

    return { enabled: featureFlag.enabled };
  } catch (error) {
    console.error(`Error fetching feature flag "${name}":`, error);
    return { enabled: false, error: "Failed to fetch feature flag" };
  }
}
