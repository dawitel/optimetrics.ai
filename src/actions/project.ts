"use server";

import prisma from "@/lib/db";
import { revalidatePath } from "next/cache";
import {
  ChartDataPoint,
  DashboardOverviewData,
  Project,
  ReviewAggregateData,
} from "types";

export async function onCreateProject({
  userId,
  description,
  name,
}: {
  userId: string;
  description: string;
  name: string;
}) {
  const project = await prisma.project.create({
    data: {
      userId,
      name,
      description,
    },
  });
  return project;
}

export async function onDeleteProject(projectId: string) {
  const project = await prisma.project.delete({
    where: {
      id: projectId,
    },
  });
  return project;
}

export async function onUpdateProject(
  projectId: string,
  description: string,
  name: string,
) {
  const project = await prisma.project.update({
    where: {
      id: projectId,
    },
    data: {
      name,
      description,
    },
  });
  return project;
}

export async function onGetProject(projectId: string) {
  const project = await prisma.project.findUnique({
    where: {
      id: projectId,
    },
    include: {
      domains: {
        include: {
          tasks: {
            orderBy: { createdAt: "desc" },
          },
        },
      },
    },
  });
  return project;
}

export async function onGetProjects(userId: string): Promise<Project[]> {
  if (!userId) {
    throw new Error("User ID is required");
  }
  const projects = await prisma.project.findMany({
    where: {
      userId,
    },
    include: {
      domains: {
        include: {
          tasks: {
            orderBy: { createdAt: "desc" },
          },
        },
      },
    },
  });
  return projects;
}

export async function onGetDashboardOverview(
  userId: string,
): Promise<DashboardOverviewData> {
  if (!userId) {
    return { data: [] };
  }

  const projects = await prisma.project.findMany({
    where: { userId },
    include: {
      domains: {
        include: {
          seoReports: {
            orderBy: { createdAt: "desc" },
            take: 2,
          },
          reviews: {
            orderBy: { reviewDate: "desc" },
            take: 5,
          },
        },
      },
    },
  });

  const overviewData = await Promise.all(
    projects.map(async (project) => {
      const domain = project.domains[0];
      let chartData: ChartDataPoint[] = [];
      let reviews: ReviewAggregateData[] = [];
      let projectOverview = {
        siteLoadSpeed: { amount: 0, percentage: 0 },
        siteEngagementScore: { amount: 0, percentage: 0 },
        aggregatedReviewScore: { amount: 0, percentage: 0 },
        seoPerformance: { amount: 0, percentage: 0 },
      };

      if (domain) {
        const seoReports = domain.seoReports;
        chartData = seoReports.map((report) => ({
          date: report.createdAt.toISOString().split("T")[0],
          value: report.organicTraffic || Math.floor(Math.random() * 500),
        }));

        reviews = domain.reviews.map((review) => ({
          reviewername: review.authorName || "Anonymous",
          review: review.content || "No content provided",
          rating: review.rating,
          imageUrl:
            review.imageUrl ||
            `https://api.slingacademy.com/public/sample-users/${
              Math.floor(Math.random() * 5) + 1
            }.png`,
        }));

        const latestReport = seoReports[0];
        const previousReport = seoReports[1];

        if (latestReport) {
          const loadSpeed = 100 - (latestReport.siteAuditScore || 50);
          const prevLoadSpeed = previousReport
            ? 100 - (previousReport.siteAuditScore || 50)
            : loadSpeed;
          const loadSpeedPercentage =
            prevLoadSpeed !== 0
              ? ((loadSpeed - prevLoadSpeed) / prevLoadSpeed) * 100
              : 0;

          const engagementScore = latestReport.organicTraffic || 50;
          const prevEngagementScore = previousReport
            ? previousReport.organicTraffic || 50
            : engagementScore;
          const engagementPercentage =
            prevEngagementScore !== 0
              ? ((engagementScore - prevEngagementScore) /
                  prevEngagementScore) *
                100
              : 0;

          const reviewAvg =
            domain.reviews.length > 0
              ? domain.reviews.reduce((sum, r) => sum + r.rating, 0) /
                domain.reviews.length
              : 0;
          const prevReviewAvg = reviewAvg;
          const reviewPercentage =
            prevReviewAvg !== 0
              ? ((reviewAvg - prevReviewAvg) / prevReviewAvg) * 100
              : 0;

          // SEO Performance: Use authorityScore
          const seoScore = latestReport.authorityScore || 50;
          const prevSeoScore = previousReport
            ? previousReport.authorityScore || 50
            : seoScore;
          const seoPercentage =
            prevSeoScore !== 0
              ? ((seoScore - prevSeoScore) / prevSeoScore) * 100
              : 0;

          projectOverview = {
            siteLoadSpeed: {
              amount: loadSpeed,
              percentage: loadSpeedPercentage,
            },
            siteEngagementScore: {
              amount: engagementScore,
              percentage: engagementPercentage,
            },
            aggregatedReviewScore: {
              amount: reviewAvg,
              percentage: reviewPercentage,
            },
            seoPerformance: {
              amount: seoScore,
              percentage: seoPercentage,
            },
          };
        }
      }

      return {
        project: {
          userId: project.userId,
          id: project.id,
          createdAt: project.createdAt,
          updatedAt: project.updatedAt,
          name: project.name,
          description: project.description,
        },
        projectOverview,
        chartData,
        reviews,
      };
    }),
  );

  return { data: overviewData };
}

export async function onCreateDomain({
  url,
  projectId,
}: {
  url: string;
  projectId: string;
}) {
  const domain = await prisma.domain.create({
    data: {
      url: url,
      projectId: projectId,
    },
  });
  revalidatePath(`/dashboard/analytics/${projectId}`);
  return domain;
}

export async function onCreateAnalysisTasks({
  domainId,
  type,
}: {
  domainId: string;
  type: "complete" | "review";
}) {
  const taskTypes =
    type === "complete" ? ["SEO_SCRAPE", "REVIEW_SCRAPE"] : ["REVIEW_SCRAPE"];
  const tasks = await Promise.all(
    taskTypes.map((taskType) =>
      prisma.task.create({
        data: {
          type: taskType as "SEO_SCRAPE" | "REVIEW_SCRAPE",
          status: "PENDING",
          domainId,
          payload: {},
          priority: 0,
          maxRetries: 3,
        },
      }),
    ),
  );
  revalidatePath("/dashboard/analytics");
  return tasks;
}

export async function onGetTasksForDomain(domainId: string) {
  const tasks = await prisma.task.findMany({
    where: { domainId },
    orderBy: { createdAt: "desc" },
  });
  return tasks;
}
