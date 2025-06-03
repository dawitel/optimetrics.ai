"use server";

import prisma from "@/lib/db";
import { Report } from "types";
import logger from "@/lib/logger";
import { ReportType } from "@prisma/client";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export async function getFeedbacks(): Promise<Report[]> {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });
    const userId = session?.user.id;

    if (!userId) {
      logger.error("[getFeedbacks] No valid user ID provided", { userId });
      throw new Error("User not authenticated");
    }

    const reports = await prisma.report.findMany({
      where: { userId },
      include: {
        domain: {
          include: {
            tasks: true,
          },
        },
        seoReports: {
          include: {
            keywordRankings: {
              include: {
                keyword: {
                  include: {
                    domain: {
                      include: {
                        tasks: true,
                      },
                    },
                    rankings: true,
                  },
                },
              },
            },
          },
        },
        reviews: true,
        Feedback: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return reports as Report[];
  } catch (error) {
    logger.error("[getFeedbacks] Failed to fetch reports", { error });
    throw error;
  }
}

export async function getReport(reportId: string) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });
    const userId = session?.user.id;

    if (!userId) {
      logger.error("[getReport] No valid user ID provided", { userId });
      throw new Error("User not authenticated");
    }

    const report = await prisma.report.findFirst({
      where: { id: reportId, userId },
      include: {
        domain: {
          include: {
            tasks: true,
            keywords: true,
          },
        },
        seoReports: {
          include: {
            keywordRankings: {
              include: {
                keyword: {
                  include: {
                    domain: {
                      include: {
                        tasks: true,
                      },
                    },
                    rankings: true,
                  },
                },
              },
            },
          },
        },
        reviews: true,
        Feedback: true,
      },
    });

    if (!report) {
      logger.error("[getReport] Report not found or unauthorized", {
        reportId,
        userId,
      });
      throw new Error("Report not found or unauthorized");
    }

    return report as Report;
  } catch (error) {
    logger.error("[getReport] Failed to fetch report", { error });
    throw error;
  }
}

export async function submitFeedback({
  reportId,
  reportType,
  ratings,
  comments,
}: {
  reportId: string;
  reportType: ReportType;
  ratings: {
    organicTrafficRating?: number;
    organicKeywordsRating?: number;
    siteAuditScoreRating?: number;
    backlinksRating?: number;
    averageRatingRating?: number;
    totalReviewsRating?: number;
    positiveSentimentRating?: number;
    negativeSentimentRating?: number;
  };
  comments?: string;
}) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });
    const userId = session?.user.id;

    if (!userId) {
      logger.error("[submitFeedback] No valid user ID provided", { userId });
      throw new Error("User not authenticated");
    }

    await prisma.feedback.create({
      data: {
        userId: userId,
        reportId,
        reportType,
        ...ratings,
        comments,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });

    logger.info("[submitFeedback] Feedback submitted successfully", {
      userId,
      reportId,
    });
    return { success: true };
  } catch (error) {
    logger.error("[submitFeedback] Failed to submit feedback", { error });
    throw error;
  }
}
