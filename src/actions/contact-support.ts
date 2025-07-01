"use server";

import prisma from "@/lib/db";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";

interface ContactSupportParams {
  name: string;
  email: string;
  subject: string;
  message: string;
  userId?: string;
}

export async function submitSupportRequest(params: ContactSupportParams) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    // Validate session if userId is provided
    if (
      params.userId &&
      (!session?.user?.id || session.user.id !== params.userId)
    ) {
      throw new Error("Unauthorized");
    }

    // Create support ticket in database
    const res = await prisma.supportTicket.create({
      data: {
        name: params.name,
        email: params.email,
        subject: params.subject,
        message: params.message,
        userId: params.userId,
        status: "OPEN",
      },
    });

    const adminappurl = process.env.ADMIN_APP_URL || "http://localhost:3001";

    await prisma.adminNotification.create({
      data: {
        message: "A support ticket has een created, please check and respond",
        level: "WARNING",
        link: `${adminappurl}/support/${res.id}`,
      },
    });

    return {
      success: true,
      message: "Support request submitted successfully!",
    };
  } catch (error) {
    console.error("Failed to submit support request:", error);
    return {
      success: false,
      message: "Failed to submit support request. Please try again.",
    };
  }
}
