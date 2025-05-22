import { PrismaClient, Currency, Interval } from "@prisma/client";

const prisma = new PrismaClient();

async function seed() {
  try {
    const plans = [
      {
        id: "plan_standard",
        name: "Standard",
        description: "Perfect for trying out AI marketing analysis",
      },
      {
        id: "plan_plus",
        name: "Plus",
        description: "For serious marketers & small teams",
      },
      {
        id: "plan_ultimate",
        name: "Ultimate",
        description: "Complete AI-powered marketing suite",
      },
    ];

    for (const plan of plans) {
      await prisma.plan.upsert({
        where: { id: plan.id },
        update: {},
        create: plan,
      });
      console.log(`Seeded plan: ${plan.name}`);
    }

    // Seed Prices
    const prices = [
      {
        id: "price_standard",
        planId: "plan_standard",
        amount: 0, // $0
        currency: Currency.ETB,
        interval: Interval.MONTHLY,
      },
      {
        id: "price_1OYxkqFj9oKEERu1NbKUxXxN",
        planId: "plan_plus",
        amount: 67, // $67 in cents
        currency: Currency.ETB,
        interval: Interval.MONTHLY,
      },
      {
        id: "price_1OYxkqFj9oKEERu1KfJGWxgN",
        planId: "plan_ultimate",
        amount: 97, // $97 in cents
        currency: Currency.ETB,
        interval: Interval.MONTHLY,
      },
    ];

    for (const price of prices) {
      await prisma.price.upsert({
        where: { id: price.id },
        update: {},
        create: price,
      });
      console.log(`Seeded price for plan: ${price.planId}`);
    }

    console.log("Database seeded successfully!");
  } catch (error) {
    console.error("Seeding failed:", error);
    throw error;
  }
}

seed()
  .catch((e) => {
    console.error("Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
