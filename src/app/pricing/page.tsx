import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { pricingCards } from "@/constants/landing-page";
import { PricingCardButton } from "@/features/payment/components/PricingCard";
import clsx from "clsx";
import { Check } from "lucide-react";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { hasSubscription } from "@/actions";

export default async function PricingPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return redirect("/auth/sign-in");
  }

  const hasActiveSubscription = await hasSubscription();
  if (hasActiveSubscription) {
    return redirect("/dashboard");
  }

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
              <PricingCardButton
                planId={card.planId}
                priceId={card.priceId}
                amount={card.amount}
                userId={session.user.id}
                email={session.user.email!}
                firstName={session.user.name!.split(" ")[0]}
                lastName={session.user.name!.split(" ")[1] || ""}
              />
            </CardFooter>
          </Card>
        ))}
      </div>
    </section>
  );
}
