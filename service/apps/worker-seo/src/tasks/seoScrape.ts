import { Job } from "bullmq";
import { prisma } from "@seo-analyzer/prisma";
import { SeoScrapeJobData } from "@seo-analyzer/queue/src/types";
import { TaskStatus, SeoReport } from "@seo-analyzer/prisma";
import { scrapeSeoMetrics } from "../scrapers/seoScraper";
import { logger } from "@seo-analyzer/logging";

interface SeoScrapeResult {
  report: SeoReport;
  keywordCount: number;
}

export async function processSeoScrape(
  job: Job<SeoScrapeJobData>,
): Promise<SeoScrapeResult> {
  const { taskId, domainId, url } = job.data;
  let keywordCount = 0;

  try {
    await prisma.task.update({
      where: { id: taskId },
      data: {
        status: TaskStatus.PROCESSING,
        processingAt: new Date(),
      },
    });

    const seoData = await scrapeSeoMetrics(url);

    const report = await prisma.seoReport.create({
      data: {
        domainId,
        userId: "system",
        organicTraffic: seoData.organicTraffic,
        organicKeywords: seoData.organicKeywords,
        siteAuditScore: seoData.siteAuditScore,
        backlinks: seoData.backlinks,
        referringDomains: seoData.referringDomains,
        authorityScore: seoData.authorityScore,
        data: seoData.rawData,
      },
    });

    for (const keyword of seoData.keywords) {
      const keywordRecord = await prisma.keyword.create({
        data: {
          domainId,
          keyword: keyword.term,
          searchVolume: keyword.searchVolume,
          keywordDifficulty: keyword.difficulty,
        },
      });

      await prisma.keywordRanking.create({
        data: {
          keywordId: keywordRecord.id,
          seoReportId: report.id,
          position: keyword.position,
          region: keyword.region,
        },
      });
      keywordCount++;
    }

    await prisma.task.update({
      where: { id: taskId },
      data: {
        status: TaskStatus.COMPLETED,
        completedAt: new Date(),
      },
    });

    return {
      report,
      keywordCount,
    };
  } catch (error: any) {
    logger.error("SEO scraping failed:", error);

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
