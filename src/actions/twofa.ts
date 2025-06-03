"use server";

import prisma from "@/lib/db";
import logger from "@/lib/logger";
import speakeasy from "speakeasy";
import QRCode from "qrcode";
import bcrypt from "bcryptjs";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export async function generateTOTPSecret(email: string) {
  try {
    const secret = speakeasy.generateSecret({
      length: 20,
      name: `OptimetricsAI:${email}`,
      issuer: "OptimetricsAI",
    });
    if (!secret.otpauth_url) throw new Error("Failed to generate OTP auth URL");

    const plainBackupCodes = Array.from({ length: 10 }, () => {
      const array = new Uint8Array(8);
      crypto.getRandomValues(array);
      return Array.from(array)
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
    });
    const hashedBackupCodes = await Promise.all(
      plainBackupCodes.map((code) => bcrypt.hash(code, 10)),
    );

    await prisma.user.update({
      where: { email },
      data: {
        totpSecret: secret.base32,
        backupCodes: JSON.stringify(hashedBackupCodes),
        twoFactorEnabled: false,
      },
    });

    const qrCodeUrl = await QRCode.toDataURL(secret.otpauth_url);
    return { secret: secret.base32, qrCodeUrl, backupCodes: plainBackupCodes };
  } catch (error) {
    logger.error(`Failed to generate TOTP secret for ${email}`, {
      error: error instanceof Error ? error.message : "Unknown error",
    });
    throw new Error("Failed to generate 2FA setup");
  }
}

export async function verifyTOTP(
  email: string,
  token: string,
): Promise<boolean> {
  try {
    const user = await prisma.user.findUnique({
      where: { email },
      select: { totpSecret: true },
    });

    if (!user?.totpSecret) {
      throw new Error("TOTP not set up for this user");
    }

    const normalizedToken = token.replace(/\s/g, "");

    const isValid = speakeasy.totp.verify({
      secret: user.totpSecret,
      encoding: "base32",
      token: normalizedToken,
      window: 1,
    });

    if (!isValid) {
      logger.warn(`Invalid TOTP for ${email}`, { token: normalizedToken });
    }

    return isValid;
  } catch (error) {
    logger.error(`Error verifying TOTP for ${email}`, {
      error: error instanceof Error ? error.message : "Unknown error",
    });
    throw new Error("Failed to verify TOTP");
  }
}

export async function verifyBackupCode(
  email: string,
  code: string,
): Promise<boolean> {
  try {
    const user = await prisma.user.findUnique({
      where: { email },
      select: { backupCodes: true },
    });

    if (!user?.backupCodes) {
      throw new Error("No backup codes available");
    }

    let hashedBackupCodes: string[];
    try {
      hashedBackupCodes = JSON.parse(user.backupCodes as string);
      if (!Array.isArray(hashedBackupCodes)) {
        throw new Error("Backup codes is not an array");
      }
    } catch (error) {
      logger.error(`Invalid backupCodes JSON for user ${email}`, {
        error: error instanceof Error ? error.message : "Unknown error",
      });
      throw new Error("Invalid backup codes format");
    }

    if (!hashedBackupCodes.length) {
      throw new Error("No backup codes available");
    }

    let validCodeIndex = -1;
    for (let i = 0; i < hashedBackupCodes.length; i++) {
      if (await bcrypt.compare(code, hashedBackupCodes[i])) {
        validCodeIndex = i;
        break;
      }
    }

    if (validCodeIndex === -1) {
      logger.warn(`Invalid backup code for ${email}`, { code });
      return false;
    }

    const updatedCodes = [...hashedBackupCodes];
    updatedCodes.splice(validCodeIndex, 1);

    await prisma.user.update({
      where: { email },
      data: { backupCodes: JSON.stringify(updatedCodes) },
    });

    return true;
  } catch (error) {
    logger.error(`Error verifying backup code for ${email}`, {
      error: error instanceof Error ? error.message : "Unknown error",
    });
    throw new Error("Failed to verify backup code");
  }
}

export async function enableTwoFA(email: string) {
  try {
    await prisma.user.update({
      where: { email },
      data: { twoFactorEnabled: true },
    });
  } catch (error) {
    logger.error(`Error enabling 2FA for ${email}`, {
      error: error instanceof Error ? error.message : "Unknown error",
    });
    throw new Error("Failed to enable 2FA");
  }
}

export async function onCheck2FA(): Promise<boolean> {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      throw new Error("User not found");
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
    });

    if (!user) {
      throw new Error("User not found");
    }

    return user.twoFactorEnabled;
  } catch {
    return false;
  }
}

export async function checkUserTwoFA(email: string) {
  try {
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, twoFactorEnabled: true },
    });

    if (!user) {
      logger.info("[checkUserTwoFA] No user found with email", { email });
      return {
        success: false,
        error: "User not found, please sign up.",
        userExists: false,
        twoFactorEnabled: false,
      };
    }

    logger.info("[checkUserTwoFA] User found", {
      userId: user.id,
      twoFactorEnabled: user.twoFactorEnabled,
    });

    return {
      success: true,
      userExists: true,
      twoFactorEnabled: user.twoFactorEnabled,
    };
  } catch (err) {
    const errorMsg =
      err instanceof Error ? err.message : "Failed to check user 2FA status.";
    logger.error("[checkUserTwoFA] Error checking user 2FA status", {
      error: errorMsg,
      email,
    });
    return {
      success: false,
      error: "An unexpected error occurred. Please try again.",
      userExists: false,
      twoFactorEnabled: false,
    };
  }
}
