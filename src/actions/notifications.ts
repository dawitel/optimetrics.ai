"use server";

import prisma from "@/lib/db";
import logger from "@/lib/logger";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { Notification } from "types";
import { NotificationLevel } from "@prisma/client";

export type CreateAdminNotificationParams = {
  message: string;
  level?: NotificationLevel;
  link?: string;
};

export async function createAdminNotification({
  message,
  level = "INFO",
  link,
}: CreateAdminNotificationParams): Promise<Notification> {
  try {
    const notification = await prisma.adminNotification.create({
      data: {
        message,
        level,
        link,
      },
    });

    return notification as Notification;
  } catch (error) {
    logger.error("[createAdminNotification] Failed to create notification", {
      error,
      message,
    });
    throw error;
  }
}

export type CreateNotificationParams = {
  userId: string;
  message: string;
  level?: NotificationLevel;
  projectId?: string;
  link?: string;
};

export async function createNotification({
  userId,
  message,
  level = "INFO",
  projectId,
  link,
}: CreateNotificationParams): Promise<Notification> {
  try {
    if (!userId || !message) {
      throw new Error("Missing required fields (userId and message)");
    }

    const userExists = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true },
    });

    if (!userExists) {
      throw new Error("User not found");
    }

    if (projectId) {
      const projectExists = await prisma.project.findFirst({
        where: { id: projectId, userId },
        select: { id: true },
      });

      if (!projectExists) {
        throw new Error("Project not found or doesn't belong to user");
      }
    }

    const notification = await prisma.notification.create({
      data: {
        userId,
        message,
        level,
        projectId,
        link,
      },
      include: {
        project: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    logger.info("[createNotification] Notification created successfully", {
      userId,
      notificationId: notification.id,
    });

    return notification as Notification;
  } catch (error) {
    logger.error("[createNotification] Failed to create notification", {
      error,
      userId,
      message,
    });
    throw error;
  }
}
export async function getNotifications(): Promise<Notification[]> {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });
    const userId = session?.user.id;

    if (!userId) {
      logger.error("[getNotifications] No valid user ID provided", { userId });
      throw new Error("User not authenticated");
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        notificationsOff: true,
        pushnotificationsOff: true,
      },
    });

    if (!user) {
      logger.error("[getNotifications] User not found", { userId });
      throw new Error("User not found");
    }

    if (user.notificationsOff || user.pushnotificationsOff) {
      logger.info("[getNotifications] Notifications disabled for user", {
        userId,
        notificationsOff: user.notificationsOff,
        pushNotificationsOff: user.pushnotificationsOff,
      });
      return [];
    }

    const notifications = await prisma.notification.findMany({
      where: { userId, archived: false },
      orderBy: { createdAt: "desc" },
      include: {
        project: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return notifications as Notification[];
  } catch (error) {
    logger.error("[getNotifications] Failed to fetch notifications", { error });
    throw error;
  }
}

export async function archiveNotification(
  notificationId: string,
): Promise<void> {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });
    const userId = session?.user.id;

    if (!userId) {
      logger.error("[archiveNotification] No valid user ID provided", {
        userId,
      });
      throw new Error("User not authenticated");
    }

    await prisma.notification.update({
      where: {
        id: notificationId,
        userId,
      },
      data: {
        isRead: true,
        archived: true,
        updatedAt: new Date(),
      },
    });

    logger.info("[archiveNotification] Notification archived successfully", {
      userId,
      notificationId,
    });
  } catch (error) {
    logger.error("[archiveNotification] Failed to archive notification", {
      error,
    });
    throw error;
  }
}

export async function archiveAllNotifications(): Promise<void> {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });
    const userId = session?.user.id;

    if (!userId) {
      logger.error("[archiveAllNotifications] No valid user ID provided", {
        userId,
      });
      throw new Error("User not authenticated");
    }

    await prisma.notification.updateMany({
      where: {
        userId,
        archived: false,
      },
      data: {
        isRead: true,
        archived: true,
        updatedAt: new Date(),
      },
    });

    logger.info(
      "[archiveAllNotifications] All notifications archived successfully",
      {
        userId,
      },
    );
  } catch (error) {
    logger.error(
      "[archiveAllNotifications] Failed to archive all notifications",
      { error },
    );
    throw error;
  }
}

export async function markNotificationAsRead(
  notificationId: string,
): Promise<void> {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });
    const userId = session?.user.id;

    if (!userId) {
      logger.error("[markNotificationAsRead] No valid user ID provided", {
        userId,
      });
      throw new Error("User not authenticated");
    }

    await prisma.notification.update({
      where: {
        id: notificationId,
        userId,
      },
      data: {
        isRead: true,
        updatedAt: new Date(),
      },
    });

    logger.info("[markNotificationAsRead] Notification marked as read", {
      userId,
      notificationId,
    });
  } catch (error) {
    logger.error(
      "[markNotificationAsRead] Failed to mark notification as read",
      { error },
    );
    throw error;
  }
}
