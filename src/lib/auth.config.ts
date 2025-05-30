import { NextAuthConfig, User, Account } from "next-auth";
import CredentialProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import {
  findUserByEmail,
  handleGoogleUser,
  createCredentialsUser,
  verifyTOTP,
  verifyBackupCode,
} from "@/actions/auth";
import logger from "./logger";

declare module "next-auth" {
  interface User {
    isNewUser?: boolean;
    twoFAEnabled?: boolean;
  }
  interface JWT {
    isNewUser?: boolean;
    twoFAEnabled?: boolean;
  }
  interface Session {
    user: {
      id: string;
      email?: string | null;
      name?: string | null;
      isNewUser?: boolean;
      twoFAEnabled?: boolean;
    };
  }
}

const authConfig = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",
          response_type: "code",
        },
      },
    }),
    CredentialProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        otp: { label: "OTP", type: "text", required: false },
        backupCode: { label: "Backup Code", type: "text", required: false },
        password: { label: "Password", type: "password", required: false },
        name: { label: "Name", type: "text", required: false },
      },
      async authorize(credentials) {
        if (!credentials?.email || typeof credentials.email !== "string") {
          throw new Error("Email is required");
        }

        const user = await findUserByEmail(credentials.email);

        if (credentials.otp) {
          if (!user) throw new Error("User not found");
          const isValidOtp = await verifyTOTP(
            credentials.email,
            credentials.otp as string,
          );
          if (!isValidOtp) throw new Error("Invalid TOTP");
          return {
            id: user.id,
            email: user.email,
            name: user.name,
            isNewUser: false,
            twoFAEnabled: user.twoFAEnabled,
          };
        }

        if (credentials.backupCode) {
          if (!user) throw new Error("User not found");
          const isValidBackupCode = await verifyBackupCode(
            credentials.email,
            credentials.backupCode as string,
          );
          if (!isValidBackupCode) throw new Error("Invalid backup code");
          return {
            id: user.id,
            email: user.email,
            name: user.name,
            isNewUser: false,
            twoFAEnabled: user.twoFAEnabled,
          };
        }

        if (!credentials.password || typeof credentials.password !== "string") {
          throw new Error("Password is required");
        }

        if (!user && credentials.name && typeof credentials.name === "string") {
          const newUser = await createCredentialsUser({
            email: credentials.email,
            name: credentials.name,
            password: credentials.password,
          });
          return {
            id: newUser?.id,
            email: newUser?.email,
            name: newUser?.name,
            isNewUser: true,
            twoFAEnabled: false,
          };
        }

        if (user && user.password) {
          const isPasswordValid = await bcrypt.compare(
            credentials.password,
            user.password,
          );
          if (!isPasswordValid) throw new Error("Invalid email or password");
          if (user.twoFAEnabled) {
            throw new Error("TOTP or backup code required");
          }
          return {
            id: user.id,
            email: user.email,
            name: user.name,
            isNewUser: false,
            twoFAEnabled: user.twoFAEnabled,
          };
        }

        throw new Error("Invalid credentials");
      },
    }),
  ],
  pages: {
    signIn: "/auth/sign-in",
    error: "/auth/error",
  },
  callbacks: {
    async signIn({
      user,
      account,
    }: {
      user: User;
      account: Account | null | undefined;
    }) {
      logger.info("signIn callback:", { user, account });
      if (account?.provider === "google" && user.email) {
        try {
          const googleUser = await handleGoogleUser({
            email: user.email,
            name: user.name || "Unknown",
            providerId: account.providerAccountId,
            image: user.image!,
          });

          user.id = googleUser.id;
          user.email = googleUser.email;
          user.name = googleUser.name;
          user.isNewUser = googleUser.isNewUser;
          user.twoFAEnabled = (
            await findUserByEmail(googleUser.email)
          )?.twoFAEnabled;

          logger.info("Google user processed:", {
            id: googleUser.id,
            email: googleUser.email,
            isNewUser: googleUser.isNewUser,
            twoFAEnabled: user.twoFAEnabled,
          });

          return googleUser.isNewUser
            ? "/pricing"
            : user.twoFAEnabled
              ? "/auth/verify-2fa"
              : true;
        } catch (error) {
          logger.error("Error in signIn callback for Google:", {
            error: error instanceof Error ? error.message : "Unknown error",
            email: user.email,
            providerId: account?.providerAccountId,
          });
          return "/auth/error?error=GoogleSignInFailed";
        }
      }

      if (user.isNewUser) {
        logger.info("New credentials user:", {
          id: user.id,
          email: user.email,
        });
        return "/pricing";
      }

      if (user.twoFAEnabled) {
        return "/auth/verify-2fa";
      }

      return true;
    },
    async jwt({ token, user }: { token: any; user: any }) {
      logger.info("jwt callback:", { token, user });
      if (user) {
        token.id = user.id;
        token.isNewUser = user.isNewUser;
        token.twoFAEnabled = user.twoFAEnabled;
      }
      return token;
    },
    async session({ session, token }: { session: any; token: any }) {
      logger.info("session callback:", { session, token });
      if (token.id) {
        session.user.id = token.id as string;
      }
      if (typeof token.isNewUser === "boolean") {
        session.user.isNewUser = token.isNewUser;
      }
      if (typeof token.twoFAEnabled === "boolean") {
        session.user.twoFAEnabled = token.twoFAEnabled;
      }
      logger.info("Session set:", { session });
      return session;
    },
    async redirect({ url, baseUrl }: { url: string; baseUrl: string }) {
      logger.info("redirect callback:", { url, baseUrl });
      if (url.startsWith("/")) return `${baseUrl}${url}`;
      return `${baseUrl}/dashboard`;
    },
  },
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  debug: true,
} satisfies NextAuthConfig;

export default authConfig;
