import prisma from "@/lib/db";
import { Report } from "types";
import Papa from "papaparse";

export async function getReports(userId: string): Promise<Report[]> {
  if (!userId) throw new Error("User ID is required");
  return prisma.report.findMany({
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
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getReport(reportId: string): Promise<Report | null> {
  return prisma.report.findUnique({
    where: { id: reportId },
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
    },
  });
}

export async function exportReportToCSV(report: Report): Promise<string> {
  let data: any[] = [];
  if (report.type === "SEO") {
    data = report.seoReports.map((seo) => ({
      ReportID: report.id,
      Type: report.type,
      Domain: report.domain.url,
      CreatedAt: report.createdAt.toISOString(),
      OrganicTraffic: seo.organicTraffic ?? 0,
      OrganicKeywords: seo.organicKeywords ?? 0,
      SiteAuditScore: seo.siteAuditScore ?? 0,
      SiteAuditIssues: seo.siteAuditIssues ?? 0,
      Backlinks: seo.backlinks ?? 0,
      ReferringDomains: seo.referringDomains ?? 0,
      AuthorityScore: seo.authorityScore ?? 0,
      PageLoadTime: seo.pageLoadTime ?? 0,
      MobileFriendly: seo.mobileFriendly ?? false,
    }));
  } else if (report.type === "REVIEW") {
    data = report.reviews.map((review) => ({
      ReportID: report.id,
      Type: report.type,
      Domain: report.domain.url,
      CreatedAt: report.createdAt.toISOString(),
      Source: review.source,
      Rating: review.rating,
      Sentiment: review.sentiment ?? "N/A",
      Engagement: review.engagement ?? 0,
      AuthorName: review.authorName ?? "N/A",
      ReviewDate: review.reviewDate?.toISOString() ?? "N/A",
      Content: review.content ?? "N/A",
    }));
  }
  return Papa.unparse(data);
}
