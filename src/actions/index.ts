"use server";

import prisma from "@/lib/db";
import { revalidatePath } from "next/cache";
import { v4 as uuidv4 } from "uuid";
import logger from "@/lib/logger";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";

export const signOut = async () => {
  await auth.api.signOut({
    headers: await headers(),
  });
  redirect("/");
};

export async function initiatePlanSubscription({
  planId,
  priceId,
  amount,
  userId,
  email,
  firstName,
  lastName,
}: {
  planId: string;
  priceId: string;
  amount: number;
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
}) {
  try {
    if (!userId) {
      logger.error("[initiatePlanSubscription] No valid session found", {
        userId,
      });
      return { success: false, error: "Please sign in to continue." };
    }

    // Check for existing subscription
    const existingSubscription = await prisma.subscription.findUnique({
      where: { userId: userId },
    });
    if (existingSubscription) {
      logger.info(
        "[initiatePlanSubscription] User already has a subscription",
        {
          userId: userId,
          subscriptionId: existingSubscription.id,
        },
      );
      redirect("/dashboard");
    }

    const plan = await prisma.plan.findUnique({
      where: { id: planId },
    });
    if (!plan) {
      logger.error("[initiatePlanSubscription] Invalid planId", { planId });
      return { success: false, error: "Selected plan is not available." };
    }

    if (
      planId === "plan_standard" &&
      priceId === "price_standard" &&
      amount === 0
    ) {
      const subscription = await prisma.subscription.create({
        data: {
          id: uuidv4(),
          userId: userId,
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
        `[initiatePlanSubscription] Free plan subscription created for user: ${userId}`,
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
        userId: userId,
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
          amount: amount.toString(),
          currency: "ETB",
          email: email,
          tx_ref: txRef,
          callback_url: `${baseUrl}/api/chapa/webhook`,
          return_url: `${baseUrl}/dashboard`,
          first_name: firstName || "User",
          last_name: lastName || "User",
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
      `[initiatePlanSubscription] Initiated payment for user: ${userId}`,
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
    const session = await auth.api.getSession({
      headers: await headers(),
    });
    const userId = session?.user.id;

    if (!session) {
      logger.error("[getUserSubscription] No session found", { userId });
      return { success: false, error: "you are not logged in." };
    }

    const subscription = await prisma.subscription.findUnique({
      where: { userId },
      select: { planId: true, status: true },
    });

    if (!subscription) {
      logger.info("[getUserSubscription] No subscription found for user", {
        userId,
      });
      return { success: false, error: "No subscription found." };
    }

    logger.info("[getUserSubscription] Subscription found", {
      userId,
      subscription,
    });
    return { success: true, data: subscription };
  } catch (err) {
    const errorMsg =
      err instanceof Error ? err.message : "Failed to fetch subscription.";
    logger.error("[getUserSubscription] Error fetching subscription for user", {
      error: errorMsg,
    });
    return {
      success: false,
      error: "Failed to fetch subscription. Please try again.",
    };
  }
}

export async function hasSubscription(): Promise<boolean> {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });
    const userId = session?.user.id;

    if (!session) {
      logger.error("[hasSubscription] No session found", { userId });
      return false;
    }

    const subscription = await prisma.subscription.findUnique({
      where: { userId },
      select: { status: true },
    });

    if (!subscription) {
      logger.info("[hasSubscription] No subscription found for user", {
        userId,
      });
      return false;
    }

    const isActive = subscription.status === "ACTIVE";
    logger.info("[hasSubscription] Subscription check", {
      userId,
      status: subscription.status,
      isActive,
    });
    return isActive;
  } catch (err) {
    const errorMsg =
      err instanceof Error ? err.message : "Failed to check subscription.";
    logger.error("[hasSubscription] Error checking subscription for user", {
      error: errorMsg,
    });
    return false;
  }
}

export async function updatePlanSubscription({
  userId,
  planId,
  priceId,
  amount,
  email,
  firstName,
  lastName,
}: {
  userId: string;
  planId: string;
  priceId: string;
  amount: number;
  email: string;
  firstName: string;
  lastName: string;
}) {
  try {
    if (!userId) {
      logger.error("[updatePlanSubscription] No valid session found", {
        userId,
      });
      return { success: false, error: "Please sign in to continue." };
    }

    // Check existing subscription
    const existingSubscription = await prisma.subscription.findUnique({
      where: { userId },
    });
    if (!existingSubscription) {
      logger.error("[updatePlanSubscription] No subscription found for user", {
        userId,
      });
      return { success: false, error: "No active subscription found." };
    }

    // Validate plan
    const plan = await prisma.plan.findUnique({
      where: { id: planId },
    });
    if (!plan) {
      logger.error("[updatePlanSubscription] Invalid planId", { planId });
      return { success: false, error: "Selected plan is not available." };
    }

    // Handle free plan (Standard) update
    if (
      planId === "plan_standard" &&
      priceId === "price_standard" &&
      amount === 0
    ) {
      const updatedSubscription = await prisma.subscription.update({
        where: { userId },
        data: {
          planId,
          priceId,
          interval: "MONTHLY",
          status: "ACTIVE",
          currentPeriodStart: Math.floor(Date.now() / 1000),
          currentPeriodEnd: Math.floor(Date.now() / 1000 + 30 * 24 * 60 * 60),
          billingInfo: {
            priceId,
            amount: 0,
            status: "COMPLETED",
          },
        },
        select: { id: true },
      });

      logger.info("[updatePlanSubscription] Updated to free plan for user", {
        userId,
        subscriptionId: updatedSubscription.id,
      });

      revalidatePath("/dashboard");
      return { success: true, redirectUrl: "/dashboard" };
    }

    // Validate price for paid plans
    const price = await prisma.price.findUnique({
      where: { id: priceId },
      include: { plan: true },
    });
    if (!price || price.planId !== planId) {
      logger.error("[updatePlanSubscription] Invalid priceId", { priceId });
      return { success: false, error: "Selected price is not available." };
    }

    // Verify amount matches price
    if (price.amount !== amount) {
      logger.error("[updatePlanSubscription] Amount mismatch", {
        providedAmount: amount,
        expectedAmount: price.amount,
      });
      return { success: false, error: "Invalid payment amount." };
    }

    const txRef = `optimetrics-ai-upgrade-${uuidv4()}`;
    const updatedSubscription = await prisma.subscription.update({
      where: { userId },
      data: {
        planId,
        priceId,
        interval: "MONTHLY",
        status: "UNPAID",
        currentPeriodStart: Math.floor(Date.now() / 1000),
        currentPeriodEnd: Math.floor(Date.now() / 1000 + 30 * 24 * 60 * 60),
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
      logger.error("[updatePlanSubscription] Chapa secret key not configured");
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
          amount: amount.toString(),
          currency: "ETB",
          email,
          tx_ref: txRef,
          callback_url: `${baseUrl}/api/chapa/webhook`,
          return_url: `${baseUrl}/dashboard`,
          first_name: firstName || "User",
          last_name: lastName || "User",
          title: `Optimetrics.ai Plan Upgrade`,
          description: `Upgrade to plan ${planId}`,
        }),
      },
    );

    const chapaData = await chapaResponse.json();
    if (chapaData.status !== "success" || !chapaData.data?.checkout_url) {
      await prisma.subscription.update({
        where: { userId },
        data: { status: existingSubscription.status },
      });
      logger.error(
        "[updatePlanSubscription] Failed to initiate Chapa payment",
        {
          message: chapaData.message,
        },
      );
      return {
        success: false,
        error: "Failed to initiate payment. Please try again.",
      };
    }

    logger.info("[updatePlanSubscription] Initiated payment for user", {
      userId,
      subscriptionId: updatedSubscription.id,
      txRef,
    });

    revalidatePath("/dashboard");
    return { success: true, checkoutUrl: chapaData.data.checkout_url };
  } catch (err) {
    const errorMsg =
      err instanceof Error ? err.message : "An unexpected error occurred.";
    logger.error(
      `[updatePlanSubscription] Payment initiation error: ${errorMsg}`,
      { error: err },
    );
    return {
      success: false,
      error: "An unexpected error occurred. Please try again.",
    };
  }
}
