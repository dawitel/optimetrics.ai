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
        if (!credentials?.email) {
          throw new Error("Email is required");
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email as string },
        });

        // OTP-based sign-in for existing users
        if (credentials?.otp) {
          if (!user) {
            throw new Error("User not found");
          }
          // Verify OTP (replace with real OTP validation logic)
          const isValidOtp = credentials.otp === "123456"; // Mocked OTP check
          if (!isValidOtp) {
            throw new Error("Invalid OTP");
          }
          return {
            id: user.id,
            email: user.email,
            name: user.name,
          };
        }

        if (
          !credentials?.password ||
          typeof credentials.password !== "string"
        ) {
          throw new Error("Password is required and must be a string");
        }

        // Signup for new users
        if (credentials?.password && credentials?.name) {
          if (user) {
            throw new Error("Email already taken");
          }
          // Ensure the password is a string
          const password = credentials.password.toString();
          const hashedPassword = await bcrypt.hash(password, 10); // Correct usage
          const newUser = await prisma.user.create({
            data: {
              email: credentials.email as string,
              name: credentials.name as string,
              password: hashedPassword,
              authMethod: "password", // Track authentication method
            },
          });
          return {
            id: newUser.id,
            email: newUser.email,
            name: newUser.name,
          };
        }

        // Existing user with password (legacy support, if needed)
        if (credentials?.password) {
          if (!user || !user.password) {
            throw new Error("Invalid email or password");
          }
          // Ensure both passwords are strings
          const password = credentials.password.toString();
          const hashedPassword = user.password.toString();
          const isPasswordValid = await bcrypt.compare(
            password,
            hashedPassword,
          ); // Correct usage
          if (!isPasswordValid) {
            throw new Error("Invalid email or password");
          }
          return {
            id: user.id,
            email: user.email,
            name: user.name,
          };
        }

        throw new Error("Invalid credentials");
      },
    }),
  ],
  pages: {
    signIn: "/auth/sign-in", // Updated to point to your sign-in page
  },
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google") {
        const existingUser = await prisma.user.findUnique({
          where: { email: user.email as string },
        });

        if (!existingUser) {
          await prisma.user.create({
            data: {
              email: user.email as string,
              name: user.name || "Unknown",
              authMethod: "oauth", // Track authentication method
            },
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
      if (token?.id && typeof token.id === "string") {
        session.user.id = token.id;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;

export default authConfig;
