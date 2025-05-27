import { Request, Response } from "express";
import { prisma } from "@seo-analyzer/prisma";
import { logger } from "@seo-analyzer/logging";

export class ReportController {
  async getSeoReport(req: Request, res: Response) {
    try {
      const { domainId } = req.params;
      const report = await prisma.seoReport.findFirst({
        where: { domainId },
        orderBy: { createdAt: "desc" },
        include: {
          keywordRankings: {
            include: { keyword: true },
          },
        },
      });

      if (!report) {
        return res.status(404).json({
          success: false,
          message: "No SEO report found",
          data: null,
        });
      }

      res.json({
        success: true,
        message: "SEO report retrieved successfully",
        data: report,
      });
    } catch (error) {
      logger.error("Error getting SEO report:", error);
      res.status(500).json({
        success: false,
        message: "Failed to get SEO report",
        data: null,
      });
    }
  }

  async getReviewReport(req: Request, res: Response) {
    try {
      const { domainId } = req.params;
      const reviews = await prisma.review.findMany({
        where: { domainId },
        orderBy: { reviewDate: "desc" },
      });

      const stats = {
        totalReviews: reviews.length,
        averageRating: reviews.length
          ? reviews.reduce((acc, rev) => acc + rev.rating, 0) / reviews.length
          : 0,
        sourceBreakdown: reviews.reduce(
          (acc, rev) => {
            acc[rev.source] = (acc[rev.source] || 0) + 1;
            return acc;
          },
          {} as Record<string, number>,
        ),
      };

      res.json({
        success: true,
        message: "Review report retrieved successfully",
        data: { reviews, stats },
      });
    } catch (error) {
      logger.error("Error getting review report:", error);
      res.status(500).json({
        success: false,
        message: "Failed to get review report",
        data: null,
      });
    }
  }
}
