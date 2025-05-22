"use server";

import prisma from "@/lib/db";
import logger from "@/lib/logger";
import bcrypt from "bcryptjs";
import { authenticator } from "otplib";
import QRCode from "qrcode";

interface GoogleUserInput {
  email: string;
  name: string;
  providerId: string;
  image?: string;
}

interface GoogleUserOutput {
  id: string;
  email: string;
  name: string;
  image?: string;
  isNewUser: boolean;
}

export async function handleGoogleUser({
  email,
  name,
  providerId,
  image,
}: GoogleUserInput): Promise<GoogleUserOutput> {
  try {
    const existingAuthMethod = await prisma.authMethod.findUnique({
      where: {
        provider_providerId: {
          provider: "GOOGLE",
          providerId,
        },
      },
      include: { user: true },
    });

    if (existingAuthMethod) {
      const user = existingAuthMethod.user;
      return {
        id: user.id,
        email: user.email,
        name: user.name || name,
        image: image || undefined,
        isNewUser: false,
      };
    }

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      const authMethod = await prisma.authMethod.create({
        data: {
          provider: "GOOGLE",
          providerId,
          userId: existingUser.id,
        },
      });
      logger.info(
        `[handleGoogleUser] Linked Google provider to existing user: ${email}`,
        {
          authMethodId: authMethod.id,
        },
      );
      return {
        id: existingUser.id,
        email: existingUser.email,
        name: existingUser.name || name,
        image: image || undefined,
        isNewUser: false,
      };
    }

    const newUser = await prisma.user.create({
      data: {
        email,
        name,
        status: "ACTIVE",
        authMethods: {
          create: {
            provider: "GOOGLE",
            providerId,
          },
        },
      },
    });

    logger.info(`[handleGoogleUser] Created new user: ${email}`, {
      userId: newUser.id,
    });

    return {
      id: newUser.id,
      email: newUser.email,
      name: newUser.name || name,
      image: image || undefined,
      isNewUser: true,
    };
  } catch (error) {
    logger.error(`[handleGoogleUser] Error processing Google user: ${email}`, {
      error: error instanceof Error ? error.message : "Unknown error",
    });
    throw new Error("Failed to process Google user");
  }
}

export async function findUserByEmail(email: string) {
  return prisma.user.findUnique({
    where: { email },
    include: { authMethods: true },
  });
}

export async function createCredentialsUser({
  email,
  name,
  password,
}: {
  email: string;
  name: string;
  password: string;
}) {
  const hashedPassword = await bcrypt.hash(password, 10);
  return prisma.user.create({
    data: {
      email,
      name,
      password: hashedPassword,
      status: "ACTIVE",
      backupCodes: JSON.stringify([]),
      authMethods: {
        create: {
          provider: "CREDENTIALS",
          providerId: email,
        },
      },
    },
  });
}

export async function generateTOTPSecret(email: string) {
  // Generate TOTP secret using otplib
  const secret = authenticator.generateSecret();

  // Generate otpauth URL for QR code
  const otpauthUrl = authenticator.keyuri(email, "OptimetricsAI", secret);
  if (!otpauthUrl) throw new Error("Failed to generate OTP auth URL");

  // Generate 10 backup codes using Web Crypto API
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
      totpSecret: secret,
      backupCodes: JSON.stringify(hashedBackupCodes),
      twoFAEnabled: false,
    },
  });

  const qrCodeUrl = await QRCode.toDataURL(otpauthUrl);
  return { secret, qrCodeUrl, backupCodes: plainBackupCodes };
}

export async function verifyTOTP(
  email: string,
  token: string,
): Promise<boolean> {
  const user = await prisma.user.findUnique({
    where: { email },
    select: { totpSecret: true },
  });

  if (!user?.totpSecret) {
    throw new Error("TOTP not set up for this user");
  }

  return authenticator.verify({
    token,
    secret: user.totpSecret,
  });
}

export async function verifyBackupCode(
  email: string,
  code: string,
): Promise<boolean> {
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
    return false;
  }

  // Remove used backup code
  const updatedCodes = [...hashedBackupCodes];
  updatedCodes.splice(validCodeIndex, 1);

  await prisma.user.update({
    where: { email },
    data: { backupCodes: JSON.stringify(updatedCodes) },
  });

  return true;
}

export async function enableTwoFA(email: string) {
  await prisma.user.update({
    where: { email },
    data: { twoFAEnabled: true },
  });
}
