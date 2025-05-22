"use server";

import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import logger from "@/lib/logger";

export async function GET(request: Request) {
  const startTime = Date.now();
  const { searchParams } = new URL(request.url);
  const trx_ref = searchParams.get("trx_ref");
  const ref_id = searchParams.get("ref_id");
  const status = searchParams.get("status");

  console.log("Chapa webhook GET received", {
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
  console.log(`GET /api/chapa/webhook ${response.status} in ${duration}ms`);
  return response;
}

export async function OPTIONS() {
  console.log("Chapa webhook OPTIONS received");
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    },
  });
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
    // Use raw SQL to query JSON field in SQLite
    const subscriptions = await prisma.$queryRaw<
      Array<{
        id: string;
        billingInfo: any;
        status: string;
      }>
    >`
      SELECT id, billingInfo, status
      FROM Subscription
      WHERE billingInfo->>'tx_ref' = ${trx_ref}
      LIMIT 1
    `;

    const subscription = subscriptions[0];

    if (!subscription) {
      logger.error("Subscription not found for transaction", { trx_ref });
      return NextResponse.json(
        { success: false, error: "Subscription not found" },
        { status: 404 },
      );
    }

    const billingInfo = subscription.billingInfo;
    const updatedBillingInfo = {
      ...billingInfo,
      status: status === "success" ? "SUCCESS" : "FAILED",
      chapa_ref_id: ref_id || billingInfo.chapa_ref_id || null,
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

      console.log("Payment verified", {
        trx_ref,
        subscriptionId: subscription.id,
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

      console.log("Payment failed", { trx_ref, status });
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
