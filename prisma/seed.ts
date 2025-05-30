import { PrismaClient, Currency, Interval } from "@prisma/client";

const prisma = new PrismaClient();

async function seed() {
  try {
    // Seed Ethiopia and its cities
    const ethiopia = await prisma.country.upsert({
      where: { name: "Ethiopia" },
      update: {},
      create: {
        name: "Ethiopia",
        cities: {
          create: [
            { name: "Addis Ababa" },
            { name: "Dire Dawa" },
            { name: "Mekele" },
            { name: "Gondar" },
            { name: "Bahir Dar" },
            { name: "Hawassa" },
            { name: "Jimma" },
            { name: "Adama" },
            { name: "Arba Minch" },
            { name: "Debre Markos" },
            { name: "Dessie" },
            { name: "Harar" },
            { name: "Jijiga" },
            { name: "Shashamane" },
            { name: "Wolaita Sodo" },
            { name: "Asella" },
            { name: "Debre Birhan" },
            { name: "Gambela" },
            { name: "Nekemte" },
            { name: "Semera" },
          ],
        },
      },
    });
    console.log(`Seeded country: ${ethiopia.name}`);

    // Seed Plans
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
        amount: 0,
        currency: Currency.ETB,
        interval: Interval.MONTHLY,
      },
      {
        id: "price_1OYxkqFj9oKEERu1NbKUxXxN",
        planId: "plan_plus",
        amount: 67,
        currency: Currency.ETB,
        interval: Interval.MONTHLY,
      },
      {
        id: "price_1OYxkqFj9oKEERu1KfJGWxgN",
        planId: "plan_ultimate",
        amount: 97,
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
