"use server";

import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import logger from "@/lib/logger";
import {
  createAdminNotification,
  createNotification,
} from "@/actions/notifications";

export async function GET(request: Request) {
  const startTime = Date.now();
  const { searchParams } = new URL(request.url);
  const trx_ref = searchParams.get("trx_ref");
  const ref_id = searchParams.get("ref_id");
  const status = searchParams.get("status");

  logger.info("Chapa webhook GET received", {
    trx_ref,
    ref_id,
    status,
    query: searchParams.toString(),
    headers: Object.fromEntries(request.headers),
    method: request.method,
    url: request.url,
    forwardedFor: request.headers.get("x-vercel-forwarded-for"),
  });

  const response = await handleWebhook(trx_ref, ref_id, status);
  const duration = Date.now() - startTime;
  logger.info(`GET /api/chapa/webhook ${response.status} in ${duration}ms`);
  return response;
}

async function handleWebhook(
  trx_ref: string | null,
  ref_id: string | null,
  status: string | null,
) {
  if (!trx_ref || !status) {
    logger.error("Missing required parameters in Chapa webhook", {
      trx_ref,
      status,
    });
    return NextResponse.json(
      { success: false, error: "Missing required parameters" },
      { status: 400 },
    );
  }

  try {
    const subscription = await prisma.subscription.findFirst({
      where: {
        billingInfo: {
          path: ["tx_ref"],
          equals: trx_ref,
        },
      },
      include: {
        plan: true,
      },
    });

    if (!subscription) {
      logger.error("Subscription not found for transaction", { trx_ref });
      return NextResponse.json(
        { success: false, error: "Subscription not found" },
        { status: 404 },
      );
    }

    const billingInfo = subscription.billingInfo as {
      tx_ref: string;
      chapa_ref_id?: string | null;
      is_upgrade?: boolean;
      [key: string]: any;
    } | null;

    const isUpgrade = billingInfo?.is_upgrade === true;

    const updatedBillingInfo = {
      ...billingInfo,
      status: status === "success" ? "SUCCESS" : "FAILED",
      chapa_ref_id: ref_id || billingInfo?.chapa_ref_id || null,
      updatedAt: new Date().toISOString(),
    };

    if (status === "success") {
      await prisma.subscription.update({
        where: { id: subscription.id },
        data: {
          status: "ACTIVE",
          billingInfo: updatedBillingInfo,
          updatedAt: new Date(),
        },
      });

      const notificationMessage = isUpgrade
        ? `You have successfully upgraded to ${subscription.plan.name} plan`
        : `You have successfully subscribed to ${subscription.plan.name} plan`;

      const adminNotificationMessage = isUpgrade
        ? `A user has upgraded to ${subscription.plan.name} plan`
        : `A user has subscribed to ${subscription.plan.name} plan`;

      await createNotification({
        message: notificationMessage,
        userId: subscription.userId,
        level: "INFO",
      });

      await createAdminNotification({
        message: adminNotificationMessage,
        level: "INFO",
      });

      logger.info("Payment verified", {
        trx_ref,
        subscriptionId: subscription.id,
        isUpgrade,
      });
    } else {
      await prisma.subscription.update({
        where: { id: subscription.id },
        data: {
          status: "INACTIVE",
          billingInfo: updatedBillingInfo,
          updatedAt: new Date(),
        },
      });

      logger.error("Payment failed", { trx_ref, status, isUpgrade });
    }

    return NextResponse.json(
      { success: true, message: "Webhook processed successfully" },
      { status: 200 },
    );
  } catch (error) {
    const errorMsg =
      error instanceof Error ? error.message : "Failed to process webhook";
    logger.error("Error processing Chapa webhook", {
      error: errorMsg,
      trx_ref,
    });
    return NextResponse.json(
      { success: false, error: errorMsg },
      { status: 500 },
    );
  }
}
