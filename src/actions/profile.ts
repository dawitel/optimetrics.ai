// src/actions/profile.ts
"use server";

import prisma from "@/lib/db";
import logger from "@/lib/logger";
import { auth } from "@/lib/auth";
import { ProfileFormValues } from "@/features/profile/utils/form-schema";

export async function getUserProfile() {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      logger.error("[getUserProfile] No valid session found", { session });
      return { success: false, error: "Please sign in to continue." };
    }

    const profile = await prisma.profile.findUnique({
      where: { userId: session.user.id },
      include: { country: true, city: true },
    });

    if (!profile) {
      return { success: false, error: "No profile found." };
    }

    return { success: true, data: profile };
  } catch (err) {
    const errorMsg =
      err instanceof Error ? err.message : "Failed to fetch profile.";
    logger.error(`[getUserProfile] Error fetching profile`, {
      error: errorMsg,
    });
    return {
      success: false,
      error: "Failed to fetch profile. Please try again.",
    };
  }
}

export async function createOrUpdateProfile(data: ProfileFormValues) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      logger.error("[createOrUpdateProfile] No valid session found", {
        session,
      });
      return { success: false, error: "Please sign in to continue." };
    }

    const existingProfile = await prisma.profile.findUnique({
      where: { userId: session.user.id },
    });

    const profileData = {
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      contactNumber: data.contactNumber,
      countryId: data.countryId,
      cityId: data.cityId,
      notificationPreference: data.notificationPreference,
      languagePreference: data.languagePreference,
    };

    let profile;
    if (existingProfile) {
      profile = await prisma.profile.update({
        where: { userId: session.user.id },
        data: profileData,
      });
    } else {
      profile = await prisma.profile.create({
        data: {
          userId: session.user.id,
          ...profileData,
        },
      });
    }

    logger.info(
      `[createOrUpdateProfile] Profile ${existingProfile ? "updated" : "created"} for user: ${session.user.id}`,
    );
    return { success: true, data: profile };
  } catch (err) {
    const errorMsg =
      err instanceof Error ? err.message : "Failed to save profile.";
    logger.error(`[createOrUpdateProfile] Error saving profile`, {
      error: errorMsg,
    });
    return {
      success: false,
      error: "Failed to save profile. Please try again.",
    };
  }
}

export async function getCountries() {
  try {
    const countries = await prisma.country.findMany({
      orderBy: { name: "asc" },
    });
    return { success: true, data: countries };
  } catch (err) {
    logger.error("[getCountries] Error fetching countries", { error: err });
    return { success: false, error: "Failed to fetch countries." };
  }
}

export async function getCities(countryId: string) {
  try {
    const cities = await prisma.city.findMany({
      where: { countryId },
      orderBy: { name: "asc" },
    });
    return { success: true, data: cities };
  } catch (err) {
    logger.error("[getCities] Error fetching cities", { error: err });
    return { success: false, error: "Failed to fetch cities." };
  }
}
