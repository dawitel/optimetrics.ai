import { PrismaClient, NotificationLevel } from "@prisma/client";

const prisma = new PrismaClient();

async function seedNotifications() {
  const userId = "yx0RGUBhPZPonVIskGOSbvg0KDitErUO";
  const projectIds = [
    "id2c6ceda2-9963-4fb6-8221-04a198c2d076",
    "5ceeafef-b705-4c8b-965b-dcc12dd2bf1f",
  ];

  // Sample notification data
  const notifications = [
    {
      userId,
      projectId: projectIds[0],
      message: "SEO analysis completed for Project A",
      level: NotificationLevel.INFO,
      link: `http://localhost:3000/dashboard/analysis?projectId=${projectIds[0]}`,
      isRead: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      userId,
      projectId: projectIds[0],
      message: "Warning: Site audit score dropped below 80 for Project A",
      level: NotificationLevel.WARNING,
      link: `http://localhost:3000/dashboard/analysis?projectId=${projectIds[0]}`,
      isRead: false,
      createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
      updatedAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
    },
    {
      userId,
      projectId: projectIds[1],
      message: "Review aggregation completed for Project B",
      level: NotificationLevel.INFO,
      link: `http://localhost:3000/dashboard/analysis?projectId=${projectIds[1]}`,
      isRead: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      userId,
      projectId: projectIds[1],
      message: "Error: Failed to fetch reviews for Project B",
      level: NotificationLevel.ERROR,
      link: `http://localhost:3000/dashboard/analysis?projectId=${projectIds[1]}`,
      isRead: false,
      createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000), // 12 hours ago
      updatedAt: new Date(Date.now() - 12 * 60 * 60 * 1000),
    },
    {
      userId,
      projectId: null,
      message: "Welcome to the dashboard! Check your projects.",
      level: NotificationLevel.INFO,
      link: null,
      isRead: false,
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
      updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    },
  ];

  try {
    // Ensure projects exist
    for (const projectId of projectIds) {
      await prisma.project.upsert({
        where: { id: projectId },
        update: {},
        create: {
          id: projectId,
          userId,
          name: `Project ${projectId.slice(0, 8)}`,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      });
    }

    // Clear existing notifications for the user
    await prisma.notification.deleteMany({
      where: { userId },
    });

    // Create notifications
    for (const notification of notifications) {
      await prisma.notification.create({
        data: notification,
      });
    }

    console.log("Successfully seeded notifications for user:", userId);
  } catch (error) {
    console.error("Error seeding notifications:", error);
  } finally {
    await prisma.$disconnect();
  }
}

seedNotifications().catch((error) => {
  console.error(error);
  process.exit(1);
});
