"use server";

import prisma from "@/lib/db";

export async function getMaintenanceStatus(): Promise<{
  maintenanceMode: boolean;
  maintenanceMessage: string;
  error?: string;
}> {
  try {
    const config = await prisma.appConfig.findFirst({
      orderBy: { createdAt: "desc" },
      select: {
        maintenanceMode: true,
        maintenanceMessage: true,
      },
    });

    if (!config) {
      return {
        maintenanceMode: false,
        maintenanceMessage: "No maintenance configuration found",
      };
    }

    return {
      maintenanceMode: config.maintenanceMode,
      maintenanceMessage:
        config.maintenanceMessage ||
        "The application is undergoing scheduled maintenance.",
    };
  } catch (error) {
    console.error("Error fetching maintenance status:", error);
    return {
      maintenanceMode: false,
      maintenanceMessage: "Error checking maintenance status",
      error: "Failed to fetch maintenance status",
    };
  }
}
