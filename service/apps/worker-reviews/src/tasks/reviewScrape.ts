import { Job } from "bullmq";
import { prisma } from "@seo-analyzer/prisma";
import { ReviewScrapeJobData } from "@seo-analyzer/queue/src/types";
import { TaskStatus, ReviewSource } from "@seo-analyzer/prisma";
import { scrapeGoogleReviews } from "../aggregators/googleReviews";
import { scrapeTrustpilotReviews } from "../aggregators/trustpilotReviews";
import { logger } from "@seo-analyzer/logging";
import { ScrapeResult } from "../types";

export async function processReviewScrape(
  job: Job<ReviewScrapeJobData>,
): Promise<ScrapeResult[]> {
  const { taskId, domainId, url, sources } = job.data;

  try {
    await prisma.task.update({
      where: { id: taskId },
      data: {
        status: TaskStatus.PROCESSING,
        processingAt: new Date(),
      },
    });

    const reviews = [];

    for (const source of sources) {
      try {
        let sourceReviews: any[] = [];

        if (source === "GOOGLE") {
          sourceReviews = await scrapeGoogleReviews(url);
        } else if (source === "TRUSTPILOT") {
          sourceReviews = await scrapeTrustpilotReviews(url);
        }

        for (const review of sourceReviews) {
          const stored = await prisma.review.create({
            data: {
              domainId,
              source: source as ReviewSource,
              externalId: review.id,
              rating: review.rating,
              title: review.title,
              content: review.content,
              authorName: review.author,
              reviewDate: review.date,
              data: review.additionalData,
            },
          });
          reviews.push(stored);
        }
      } catch (error) {
        logger.error(`Failed to scrape reviews from ${source}:`, error);
      }
    }

    await prisma.task.update({
      where: { id: taskId },
      data: {
        status: TaskStatus.COMPLETED,
        completedAt: new Date(),
      },
    });

    return reviews;
  } catch (error: any) {
    logger.error("Review scraping failed:", error);

    await prisma.task.update({
      where: { id: taskId },
      data: {
        status: TaskStatus.FAILED,
        lastError: error.message,
      },
    });

    throw error;
  }
}
