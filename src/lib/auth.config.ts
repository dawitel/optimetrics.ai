// lib/auth.ts
import { NextAuthConfig } from "next-auth";
import CredentialProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import prisma from "./db";

const authConfig = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    }),
    CredentialProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        otp: { label: "OTP", type: "text", required: false },
        password: { label: "Password", type: "password", required: false },
        name: { label: "Name", type: "text", required: false },
      },
      async authorize(credentials) {
        // Type guard for required fields
        if (!credentials?.email || typeof credentials.email !== "string") {
          throw new Error("Email is required");
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
        });

        // OTP-based sign-in
        if (credentials.otp) {
          if (!user) throw new Error("User not found");
          const isValidOtp = credentials.otp === "123456"; // Replace with real OTP validation
          if (!isValidOtp) throw new Error("Invalid OTP");
          return { id: user.id, email: user.email, name: user.name };
        }

        // Check password exists and is string
        if (!credentials.password || typeof credentials.password !== "string") {
          throw new Error("Password is required");
        }

        // Signup for new users
        if (!user && credentials.name && typeof credentials.name === "string") {
          const hashedPassword = await bcrypt.hash(credentials.password, 10);
          const newUser = await prisma.user.create({
            data: {
              email: credentials.email,
              name: credentials.name,
              password: hashedPassword,
              authMethods: {
                create: {
                  provider: "CREDENTIALS",
                },
              },
            },
          });
          return { id: newUser.id, email: newUser.email, name: newUser.name };
        }

        // Existing user password login
        if (user && user.password) {
          const isPasswordValid = await bcrypt.compare(
            credentials.password,
            user.password,
          );
          if (!isPasswordValid) throw new Error("Invalid email or password");
          return { id: user.id, email: user.email, name: user.name };
        }

        throw new Error("Invalid credentials");
      },
    }),
  ],
  pages: {
    signIn: "/auth/sign-in",
  },
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google" && user.email) {
        const existingUser = await prisma.user.findUnique({
          where: { email: user.email },
        });

        if (!existingUser) {
          await prisma.user.create({
            data: {
              email: user.email,
              name: user.name || "Unknown",
              authMethods: {
                create: {
                  provider: "GOOGLE",
                  providerId: account.providerAccountId,
                },
              },
            },
          });
        } else {
          // Update auth method if it doesn't exist
          await prisma.authMethod.upsert({
            where: {
              provider_providerId: {
                provider: "GOOGLE",
                providerId: account.providerAccountId,
              },
            },
            create: {
              provider: "GOOGLE",
              providerId: account.providerAccountId,
              userId: existingUser.id,
            },
            update: {},
          });
        }
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user?.id) {
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (token?.id) {
        session.user.id = token.id as string;
      }
      return session;
    },
  },
  session: {
    strategy: "jwt",
  },
} satisfies NextAuthConfig;

export default authConfig;
