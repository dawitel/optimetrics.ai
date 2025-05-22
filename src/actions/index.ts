// src/actions/index.ts
"use server";

import prisma from "@/lib/db";
import { revalidatePath } from "next/cache";
import { v4 as uuidv4 } from "uuid";
import logger from "@/lib/logger";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export async function initiatePlanSubscription({
  planId,
  priceId,
  amount,
}: {
  planId: string;
  priceId: string;
  amount: number;
}) {
  try {
    const session = await auth();
    if (!session || !session.user?.id || !session.user?.email) {
      logger.error("[initiatePlanSubscription] No valid session found", {
        session,
      });
      return { success: false, error: "Please sign in to continue." };
    }

    logger.info("[initiatePlanSubscription] Session found", {
      userId: session.user.id,
      email: session.user.email,
      isNewUser: session.user.isNewUser,
    });

    // Check for existing subscription
    const existingSubscription = await prisma.subscription.findUnique({
      where: { userId: session.user.id },
    });

    if (existingSubscription) {
      logger.info(
        "[initiatePlanSubscription] User already has a subscription",
        {
          userId: session.user.id,
          subscriptionId: existingSubscription.id,
        },
      );
      redirect("/dashboard"); // Redirect to dashboard
    }

    // Validate planId
    const plan = await prisma.plan.findUnique({
      where: { id: planId },
    });
    if (!plan) {
      logger.error("[initiatePlanSubscription] Invalid planId", { planId });
      return { success: false, error: "Selected plan is not available." };
    }

    // Handle free plan (Standard)
    if (
      planId === "plan_standard" &&
      priceId === "price_standard" &&
      amount === 0
    ) {
      const subscription = await prisma.subscription.create({
        data: {
          id: uuidv4(),
          userId: session.user.id,
          planId,
          priceId,
          interval: "MONTHLY",
          status: "ACTIVE",
          currentPeriodStart: Math.floor(Date.now() / 1000),
          currentPeriodEnd: Math.floor(
            new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).getTime() / 1000,
          ),
          billingInfo: {
            priceId,
            amount: 0,
            status: "COMPLETED",
          },
        },
        select: { id: true },
      });

      logger.info(
        `[initiatePlanSubscription] Free plan subscription created for user: ${session.user.id}`,
        {
          subscriptionId: subscription.id,
        },
      );

      revalidatePath("/dashboard");
      return { success: true, redirectUrl: "/dashboard" };
    }

    // Validate priceId for paid plans
    const price = await prisma.price.findUnique({
      where: { id: priceId },
      include: { plan: true },
    });
    if (!price || price.planId !== planId) {
      logger.error("[initiatePlanSubscription] Invalid priceId", { priceId });
      return { success: false, error: "Selected price is not available." };
    }

    // Verify amount matches price
    if (price.amount !== amount) {
      logger.error("[initiatePlanSubscription] Amount mismatch", {
        providedAmount: amount,
        expectedAmount: price.amount,
      });
      return { success: false, error: "Invalid payment amount." };
    }

    const txRef = `optimetrics-ai-${uuidv4()}`;
    const subscription = await prisma.subscription.create({
      data: {
        id: uuidv4(),
        userId: session.user.id,
        planId,
        priceId,
        interval: "MONTHLY",
        status: "UNPAID",
        currentPeriodStart: Math.floor(Date.now() / 1000),
        currentPeriodEnd: Math.floor(
          new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).getTime() / 1000,
        ),
        billingInfo: {
          priceId,
          amount,
          status: "PENDING",
          tx_ref: txRef,
        },
      },
      select: { id: true },
    });

    const chapaSecretKey = process.env.CHAPA_SECRET_KEY;
    if (!chapaSecretKey) {
      logger.error(
        "[initiatePlanSubscription] Chapa secret key not configured",
      );
      return {
        success: false,
        error: "Payment configuration error. Please try again later.",
      };
    }

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
    const chapaResponse = await fetch(
      "https://api.chapa.co/v1/transaction/initialize",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${chapaSecretKey}`,
        },
        body: JSON.stringify({
          amount: amount.toString(), // Convert cents to dollars for Chapa
          currency: "ETB", // Match Price.currency
          email: session.user.email,
          tx_ref: txRef,
          callback_url: `${baseUrl}/api/chapa/webhook`,
          return_url: `${baseUrl}/auth/verify-2fa`,
          first_name: session.user.name?.split(" ")[0] || "User",
          last_name: session.user.name?.split(" ").slice(1).join(" ") || "User",
          title: `Optimetrics.ai Subscription`,
          description: `Subscription payment for plan ${planId}`,
        }),
      },
    );

    const chapaData = await chapaResponse.json();
    if (chapaData.status !== "success" || !chapaData.data?.checkout_url) {
      await prisma.subscription.delete({ where: { id: subscription.id } });
      logger.error(
        "[initiatePlanSubscription] Failed to initiate Chapa payment",
        {
          message: chapaData.message,
        },
      );
      return {
        success: false,
        error: "Failed to initiate payment. Please try again.",
      };
    }

    logger.info(
      `[initiatePlanSubscription] Initiated payment for user: ${session.user.id}`,
      {
        subscriptionId: subscription.id,
        txRef,
      },
    );

    revalidatePath("/dashboard");
    return { success: true, checkoutUrl: chapaData.data.checkout_url };
  } catch (err) {
    const errorMsg =
      err instanceof Error ? err.message : "An unexpected error occurred.";
    logger.error(
      `[initiatePlanSubscription] Payment initiation error: ${errorMsg}`,
      {
        error: err,
      },
    );
    return {
      success: false,
      error: "An unexpected error occurred. Please try again.",
    };
  }
}

export async function getUserSubscription() {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      logger.error("[getUserSubscription] No valid session found", { session });
      return { success: false, error: "Please sign in to continue." };
    }

    const userId = session.user.id;
    const subscription = await prisma.subscription.findUnique({
      where: { userId },
      select: { planId: true, status: true },
    });

    if (!subscription) {
      return { success: false, error: "No subscription found." };
    }

    return { success: true, data: subscription };
  } catch (err) {
    const errorMsg =
      err instanceof Error ? err.message : "Failed to fetch subscription.";
    logger.error(`[getUserSubscription] Error fetching subscription for user`, {
      error: errorMsg,
      userId: "unknown",
    });
    return {
      success: false,
      error: "Failed to fetch subscription. Please try again.",
    };
  }
}
