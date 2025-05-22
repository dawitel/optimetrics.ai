// src/app/pricing/page.tsx
"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { pricingCards } from "@/constants/landing-page";
import clsx from "clsx";
import { Check } from "lucide-react";
import { initiatePlanSubscription } from "@/actions";
import { toast } from "sonner";
import { getSession } from "next-auth/react";
import { useEffect } from "react";

export default function PricingPage() {
  // Debug session on mount
  useEffect(() => {
    const debugSession = async () => {
      const session = await getSession();
      console.log("Client-side session on PricingPage mount:", session);
    };
    debugSession();
  }, []);

  const handlePlanSelection = async (
    planId: string,
    priceId: string,
    amount: number,
  ) => {
    // Debug session before calling server action
    const session = await getSession();
    console.log("Client-side session before initiating subscription:", session);

    const result = await initiatePlanSubscription({ planId, priceId, amount });
    if (result.success && result.checkoutUrl) {
      window.location.href = result.checkoutUrl;
    } else {
      toast.error(result.error || "Failed to initiate payment");
    }
  };

  return (
    <section id="pricing" className="mt-64 px-4">
      <div className="text-center">
        <h2 className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-gray-100">
          Choose What Fits You Best
        </h2>
        <p className="mt-2 max-w-lg mx-auto text-muted-foreground">
          Tailored pricing plans to meet your needs. Start for free if you’re
          not ready to commit.
        </p>
      </div>
      <div className="mt-10 flex flex-wrap justify-center gap-6">
        {pricingCards.map((card) => (
          <Card
            key={card.title}
            className={clsx(
              "w-full max-w-sm flex flex-col justify-between bg-white dark:bg-gray-800 shadow-md hover:shadow-xl transition-shadow duration-300",
              {
                "border-orange-500 border-2 shadow-lg dark:border-orange-400":
                  card.title === "Unlimited",
              },
            )}
          >
            <CardHeader>
              <CardTitle className="text-orange-600 dark:text-orange-400">
                {card.title}
              </CardTitle>
              <CardDescription className="text-gray-600 dark:text-gray-300">
                {card.description}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <span className="text-4xl font-bold text-gray-800 dark:text-gray-100">
                {card.price}
              </span>
              <span className="text-muted-foreground"> / month</span>
            </CardContent>
            <CardFooter className="flex flex-col items-start gap-4">
              <div className="space-y-2">
                {card.features.map((feature) => (
                  <div
                    key={feature}
                    className="flex items-center gap-2 text-gray-700 dark:text-gray-200"
                  >
                    <Check className="h-5 w-5 text-orange-500 dark:text-orange-400" />
                    <p>{feature}</p>
                  </div>
                ))}
              </div>
              <Button
                variant="outline"
                className="w-full border-orange-500 text-orange-600 dark:text-orange-400 hover:bg-orange-500/10 transition-colors"
                onClick={() =>
                  handlePlanSelection(card.planId, card.priceId, card.amount)
                }
              >
                Get Started
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </section>
  );
}
