import { PrismaClient } from "@prisma/client";
import { faker } from "@faker-js/faker";

const prisma = new PrismaClient();

async function seed() {
  console.log("Starting database seeding...");

  // Clean up existing data
  await prisma.report.deleteMany();
  await prisma.seoReport.deleteMany();
  await prisma.review.deleteMany();
  await prisma.keywordRanking.deleteMany();
  await prisma.keyword.deleteMany();
  await prisma.task.deleteMany();
  await prisma.domain.deleteMany();
  await prisma.project.deleteMany();

  const id = "CniuxabGrHdjmOzrOP2p9WAsRcUyCAm7";

  // Create a project
  const project = await prisma.project.create({
    data: {
      id: faker.string.uuid(),
      name: "Test Website Optimization",
      description: "SEO and review analysis for test website",
      userId: id,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  });
  console.log(`Created project: ${project.name}`);

  // Create a domain
  const domain = await prisma.domain.create({
    data: {
      id: faker.string.uuid(),
      url: "https://www.testwebsite.com",
      projectId: project.id,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  });
  console.log(`Created domain: ${domain.url}`);

  // Create tasks for SEO and review scraping
  const tasks = await Promise.all([
    // SEO Tasks
    ...Array.from({ length: 3 }).map((_, i) =>
      prisma.task.create({
        data: {
          id: faker.string.uuid(),
          type: "SEO_SCRAPE",
          status: ["COMPLETED", "PROCESSING", "FAILED"][i % 3] as any,
          payload: {},
          domainId: domain.id,
          priority: 1,
          createdAt: faker.date.past({ years: 10 / 365 }), // Approx. 10 days
          updatedAt: new Date(),
          completedAt: i % 3 === 0 ? new Date() : undefined,
        },
      }),
    ),
    // Review Tasks
    ...Array.from({ length: 3 }).map((_, i) =>
      prisma.task.create({
        data: {
          id: faker.string.uuid(),
          type: "REVIEW_SCRAPE",
          status: ["COMPLETED", "PENDING", "COMPLETED"][i % 3] as any,
          payload: {},
          domainId: domain.id,
          priority: 1,
          createdAt: faker.date.past({ years: 10 / 365 }), // Approx. 10 days
          updatedAt: new Date(),
          completedAt: i % 3 !== 1 ? new Date() : undefined,
        },
      }),
    ),
  ]);
  console.log(`Created ${tasks.length} tasks`);

  // Create keywords
  const keywords = await Promise.all(
    Array.from({ length: 5 }).map(() =>
      prisma.keyword.create({
        data: {
          id: faker.string.uuid(),
          domainId: domain.id,
          keyword: faker.lorem.word(),
          searchVolume: faker.number.int({ min: 100, max: 10000 }),
          keywordEfficiency: faker.number.float({
            min: 0,
            max: 100,
            fractionDigits: 2,
          }),
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      }),
    ),
  );
  console.log(`Created ${keywords.length} keywords`);

  // Create SEO reports
  const seoReports = await Promise.all(
    Array.from({ length: 2 }).map((_, i) =>
      prisma.seoReport.create({
        data: {
          id: faker.string.uuid(),
          domainId: domain.id,
          userId: id,
          organicTraffic: faker.number.int({ min: 1000, max: 50000 }),
          organicKeywords: faker.number.int({ min: 100, max: 1000 }),
          siteAuditScore: faker.number.int({ min: 50, max: 100 }),
          siteAuditIssues: faker.number.int({ min: 0, max: 50 }),
          backlinks: faker.number.int({ min: 100, max: 10000 }),
          referringDomains: faker.number.int({ min: 10, max: 500 }),
          authorityScore: faker.number.float({
            min: 0,
            max: 100,
            fractionDigits: 2,
          }),
          pageLoadTime: faker.number.float({
            min: 0.5,
            max: 5,
            fractionDigits: 2,
          }),
          mobileFriendly: faker.datatype.boolean(),
          data: {},
          createdAt: faker.date.past({ years: 30 / 365 }), // Approx. 30 days
          updatedAt: new Date(),
          keywordRankings: {
            create: keywords.map((keyword) => ({
              id: faker.string.uuid(),
              keywordId: keyword.id,
              position: faker.number.int({ min: 1, max: 100 }),
              region: faker.location.countryCode(),
              date: faker.date.past({ years: 30 / 365 }), // Approx. 30 days
              createdAt: new Date(),
              updatedAt: new Date(),
            })),
          },
        },
        include: { keywordRankings: true },
      }),
    ),
  );
  console.log(`Created ${seoReports.length} SEO reports`);

  // Create reviews
  const reviews = await Promise.all(
    Array.from({ length: 10 }).map(() =>
      prisma.review.create({
        data: {
          id: faker.string.uuid(),
          domainId: domain.id,
          source: faker.helpers.arrayElement(["TRUSTPILOT", "GOOGLE", "OTHER"]),
          externalId: faker.string.uuid(),
          rating: faker.number.float({ min: 1, max: 5, fractionDigits: 1 }),
          title: faker.lorem.sentence(),
          content: faker.lorem.paragraph(),
          authorName: faker.person.fullName(),
          reviewDate: faker.date.past({ years: 60 / 365 }), // Approx. 60 days
          sentiment: faker.helpers.arrayElement([
            "Positive",
            "Neutral",
            "Negative",
          ]),
          engagement: faker.number.int({ min: 0, max: 100 }),
          data: { imageUrl: faker.image.avatar() },
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      }),
    ),
  );
  console.log(`Created ${reviews.length} reviews`);

  // Create reports
  const reports = await Promise.all([
    // SEO report
    prisma.report.create({
      data: {
        id: faker.string.uuid(),
        type: "SEO",
        title: "SEO Performance Report",
        domainId: domain.id,
        userId: id,
        createdAt: faker.date.past({ years: 5 / 365 }), // Approx. 5 days
        updatedAt: new Date(),
        seoReports: {
          connect: seoReports.map((seo) => ({ id: seo.id })),
        },
      },
      include: { seoReports: true, reviews: true, domain: true },
    }),
    // Review report
    prisma.report.create({
      data: {
        id: faker.string.uuid(),
        type: "REVIEW",
        title: "Customer Review Analysis",
        domainId: domain.id,
        userId: id,
        createdAt: faker.date.past({ years: 3 / 365 }), // Approx. 3 days
        updatedAt: new Date(),
        reviews: {
          connect: reviews.map((r) => ({ id: r.id })),
        },
      },
      include: { seoReports: true, reviews: true, domain: true },
    }),
  ]);
  console.log(`Created ${reports.length} reports`);

  // Update SEO reports and reviews with report IDs
  await Promise.all([
    ...seoReports.map((seo) =>
      prisma.seoReport.update({
        where: { id: seo.id },
        data: { reportId: reports[0].id },
      }),
    ),
    ...reviews.map((review) =>
      prisma.review.update({
        where: { id: review.id },
        data: { reportId: reports[1].id },
      }),
    ),
  ]);
  console.log("Linked SEO reports and reviews to reports");

  console.log("Seeding completed successfully!");
}

async function main() {
  try {
    await seed();
  } catch (error) {
    console.error("Seeding failed:", error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
