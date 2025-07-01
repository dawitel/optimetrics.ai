"use server";

import { auth } from "@/lib/auth";
import prisma from "@/lib/db";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import {
  ChartDataPoint,
  DashboardOverviewData,
  Project,
  ReviewAggregateData,
} from "types";

export async function onArchiveProject(projectId: string) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user?.id) {
      throw new Error("Unauthorized");
    }

    const project = await prisma.project.update({
      where: {
        id: projectId,
        userId: session.user.id,
      },
      data: {
        isArchived: true,
      },
    });

    revalidatePath("/dashboard/projects");
    revalidatePath(`/dashboard/projects/${projectId}`);

    return project;
  } catch (error) {
    console.error("Error archiving project:", error);
    throw new Error("Failed to archive project");
  }
}

export async function onUnarchiveProject(projectId: string) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user?.id) {
      throw new Error("Unauthorized");
    }

    const project = await prisma.project.update({
      where: {
        id: projectId,
        userId: session.user.id,
      },
      data: {
        isArchived: false,
      },
    });

    revalidatePath("/dashboard/projects");
    revalidatePath(`/dashboard/projects/${projectId}`);

    return project;
  } catch (error) {
    console.error("Error unarchiving project:", error);
    throw new Error("Failed to unarchive project");
  }
}

export async function onGetArchivedProjects(
  userId: string,
): Promise<Project[]> {
  if (!userId) {
    throw new Error("User ID is required");
  }

  const projects = await prisma.project.findMany({
    where: {
      userId,
      isArchived: true,
    },
    include: {
      domains: {
        include: {
          tasks: {
            orderBy: { createdAt: "asc" },
          },
        },
      },
    },
  });

  return projects;
}

export async function onGetActiveProjects(userId: string): Promise<Project[]> {
  if (!userId) {
    throw new Error("User ID is required");
  }

  const projects = await prisma.project.findMany({
    where: {
      userId,
      isArchived: false,
    },
    include: {
      domains: {
        include: {
          tasks: {
            orderBy: { createdAt: "asc" },
          },
        },
      },
    },
  });

  return projects;
}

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

export async function onGetDomains(userId: string) {
  try {
    const projects = await prisma.project.findMany({
      where: {
        userId: userId,
      },
      select: {
        id: true,
        name: true,
      },
    });

    const domains = await prisma.domain.findMany({
      where: {
        projectId: {
          in: projects.map((project) => project.id),
        },
      },
      select: {
        id: true,
        url: true,
        projectId: true,
        visitorsCount: true,
        lastVisitorAt: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const projectMap = new Map(
      projects.map((project) => [project.id, project.name]),
    );

    return domains.map((domain) => ({
      id: domain.id,
      url: domain.url,
      projectId: domain.projectId,
      projectName: projectMap.get(domain.projectId) || "Unknown Project",
      visitorsCount: domain.visitorsCount,
      lastVisitorAt: domain.lastVisitorAt,
      createdAt: domain.createdAt,
      updatedAt: domain.updatedAt,
    }));
  } catch (error) {
    console.error("Error fetching domains:", error);
    throw error;
  }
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
            orderBy: { createdAt: "asc" },
          },
        },
      },
    },
    orderBy: {
      createdAt: "desc",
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
          visitors: {
            orderBy: { createdAt: "asc" }, // Order by date ascending
            select: {
              createdAt: true,
            },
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

        const visitorCountByDate = domain.visitors.reduce(
          (acc, visitor) => {
            const date = visitor.createdAt.toISOString().split("T")[0];
            acc[date] = (acc[date] || 0) + 1;
            return acc;
          },
          {} as Record<string, number>,
        );

        chartData = Object.entries(visitorCountByDate).map(([date, count]) => ({
          date,
          value: count,
        }));

        chartData.sort(
          (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
        );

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
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  const domain = await prisma.domain.create({
    data: {
      url: url,
      projectId: projectId,
    },
  });
  const apiUrl =
    process.env.NEXT_PUBLIC_API_SERVER_URL || "http://localhost:8080/api/v1";
  try {
    const response = await fetch(
      `${apiUrl}/domains/${domain.id}/${session?.user?.id}/analyze`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      },
    );

    if (!response.ok) {
      throw new Error("Failed to start analysis tasks");
    }

    revalidatePath(`/dashboard/analytics/${projectId}`);
    revalidatePath("/dashboard/analytics");
  } catch (error) {
    console.error("Error starting analysis tasks:", error);
    throw new Error("Failed to start analysis tasks");
  }

  return domain;
}

export async function onGetTasksForDomain(domainId: string) {
  const tasks = await prisma.task.findMany({
    where: { domainId },
    orderBy: { createdAt: "desc" },
  });
  return tasks;
}
