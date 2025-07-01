"use server";

import prisma from "@/lib/db";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { UserProfile } from "types";

export async function getUserProfile(userId: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user?.id || session.user.id !== userId) {
    throw new Error("Unauthorized");
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      Subscription: {
        include: {
          plan: true,
          price: true,
        },
      },
      profile: {
        include: {
          country: true,
          city: true,
        },
      },
      ApiKey: {
        orderBy: {
          createdAt: "desc",
        },
      },
    },
  });

  if (!user) {
    throw new Error("User not found");
  }

  return user as UserProfile;
}

export type updateParams = {
  notificationsOff?: boolean;
  emailnotificationsOff?: boolean;
  pushnotificationsOff?: boolean;
};

export async function updateUserProfile(userId: string, data: updateParams) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user?.id || session.user.id !== userId) {
      throw new Error("Unauthorized");
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data,
    });

    if (!user) {
      throw new Error("User not found");
    }

    const updatedUser = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        Subscription: {
          include: {
            plan: true,
            price: true,
          },
        },
        profile: {
          include: {
            country: true,
            city: true,
          },
        },
        ApiKey: {
          orderBy: {
            createdAt: "desc",
          },
        },
      },
    });

    if (!updatedUser) {
      throw new Error("User not found");
    }

    return updatedUser as UserProfile;
  } catch (error) {
    console.error(error);
    throw new Error("Failed to update user profile");
  }
}
