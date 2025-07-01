"use client";

import * as React from "react";
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { ChartDataPoint } from "types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Crown } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { UpgradePlanButton } from "@/features/payment/components/upgrade-plan-button";
import { pricingCards } from "@/constants/landing-page";
import clsx from "clsx";
import { UserProfile } from "types";

const chartConfig = {
  views: {
    label: "Page Views",
  },
  value: {
    label: "Desktop",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

interface Props {
  data: ChartDataPoint[] | null;
  userPlan?: string;
  session: UserProfile;
}

export function BarGraph({ data, userPlan, session }: Props) {
  const [activeChart, setActiveChart] =
    React.useState<keyof typeof chartConfig>("value");
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = React.useState(false);
  const [isClient, setIsClient] = React.useState(false);
  const isUltimatePlan = userPlan?.toLowerCase().includes("ultimate");

  React.useEffect(() => {
    setIsClient(true);
  }, []);

  const total = React.useMemo(
    () => ({
      value: data ? data.reduce((acc, curr) => acc + curr.value, 0) : 0,
    }),
    [data],
  );

  if (!isClient) {
    return null;
  }

  return (
    <Card className="relative">
      <CardHeader className="flex flex-col items-stretch space-y-0 border-b p-0 sm:flex-row bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 transition-colors duration-300">
        <div className="flex flex-1 flex-col justify-center gap-1 px-6 py-5 sm:py-6">
          <CardTitle>Your site's visitors</CardTitle>
          <CardDescription>
            Showing total visitors for the last month
          </CardDescription>
        </div>
        <div className="flex">
          {["value"].map((key) => {
            const chart = key as keyof typeof chartConfig;
            if (!chart || total[key as keyof typeof total] === 0) return null;
            return (
              <button
                key={chart}
                data-active={activeChart === chart}
                className="data-[active=true]:bg-muted/50 relative flex flex-1 flex-col justify-center gap-1 border-t px-6 py-4 text-left even:border-l sm:border-t-0 sm:border-l sm:px-8 sm:py-6"
                onClick={() => setActiveChart(chart)}
              >
                <span className="text-muted-foreground text-xs">
                  {chartConfig[chart].label}
                </span>
                <span className="text-lg leading-none font-bold sm:text-3xl">
                  {total[key as keyof typeof total]?.toLocaleString()}
                </span>
              </button>
            );
          })}
        </div>
      </CardHeader>
      <CardContent className="px-2 sm:p-6 bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 transition-colors duration-300">
        {!isUltimatePlan ? (
          <div className="relative h-[280px] w-full flex items-center justify-center">
            <div className="absolute inset-0 bg-gray-200/80 dark:bg-gray-700/80 flex flex-col items-center justify-center rounded-lg">
              <Badge
                variant="outline"
                className="gap-1 border-gray-500 dark:border-gray-600 text-gray-500 dark:text-yellow-400 py-3 mb-4"
              >
                <Crown className="h-4 w-4" />
                Upgrade to Ultimate
              </Badge>
              <p className="text-sm text-gray-600 dark:text-gray-300 text-center max-w-[200px] mb-4">
                Unlock live visitor tracking and detailed analytics and insights
                with an Ultimate plan.
              </p>
              <Button
                variant="outline"
                onClick={() => setIsUpgradeModalOpen(true)}
                className="flex items-center gap-2 border-gray-500 dark:border-yellow-600  dark:text-yellow-400 text-black"
              >
                <Crown className="h-4 w-4" />
                Upgrade Plan
              </Button>
            </div>
          </div>
        ) : (
          <ChartContainer
            config={chartConfig}
            className="aspect-auto h-[280px] w-full"
          >
            {!data || data.length === 0 ? (
              <div className="flex items-center justify-center h-full">
                <p className="text-center text-muted-foreground">
                  There is no data currently
                </p>
              </div>
            ) : (
              <BarChart
                accessibilityLayer
                data={data}
                margin={{
                  left: 12,
                  right: 12,
                }}
              >
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  minTickGap={32}
                  tickFormatter={(value) => {
                    const date = new Date(value);
                    return date.toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    });
                  }}
                />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      className="w-[150px]"
                      nameKey="views"
                      labelFormatter={(value) => {
                        return new Date(value).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        });
                      }}
                    />
                  }
                />
                <Bar
                  dataKey={activeChart}
                  fill={`var(--color-${activeChart})`}
                />
              </BarChart>
            )}
          </ChartContainer>
        )}
      </CardContent>

      {/* Upgrade Modal */}
      <Dialog open={isUpgradeModalOpen} onOpenChange={setIsUpgradeModalOpen}>
        <DialogContent className="max-w-5xl w-full p-6 bg-white/90 dark:bg-gray-800/90 border border-gray-300 dark:border-gray-600 rounded-lg shadow-2xl">
          <DialogHeader className="relative">
            <DialogTitle className="text-2xl font-bold text-gray-900 dark:text-white text-center">
              Upgrade Your Plan from {userPlan || "No Plan"}
            </DialogTitle>
          </DialogHeader>
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
            {pricingCards.map((card) => (
              <div
                key={card.title}
                className={clsx(
                  "flex flex-col justify-between bg-white dark:bg-gray-900 shadow-md hover:shadow-xl transition-shadow duration-300 rounded-lg border p-6",
                  {
                    "border-orange-500 border-2 shadow-lg dark:border-orange-400":
                      card.planId === session?.Subscription?.plan?.id,
                  },
                )}
                role="region"
                aria-label={`${card.title} Pricing Plan`}
              >
                <div className="space-y-2">
                  <h3 className="text-xl font-semibold text-orange-600 dark:text-orange-400">
                    {card.title}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    {card.description}
                  </p>
                </div>
                <div className="my-4">
                  <span className="text-3xl font-bold text-gray-800 dark:text-gray-100">
                    {card.price}
                  </span>
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    {" "}
                    / month
                  </span>
                </div>
                <div className="flex-1 space-y-2 mb-4">
                  <ul className="space-y-2">
                    {card.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-center gap-2 text-gray-700 dark:text-gray-200 text-sm"
                      >
                        <Check className="h-4 w-4 text-orange-500 dark:text-orange-400" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <UpgradePlanButton
                    planId={card.planId}
                    priceId={card.priceId}
                    amount={card.amount}
                    userId={session?.id || ""}
                    email={session?.email || ""}
                    firstName={
                      session?.profile?.firstName ||
                      session?.name?.split(" ")[0] ||
                      "User"
                    }
                    lastName={
                      session?.profile?.lastName ||
                      session?.name?.split(" ")[1] ||
                      ""
                    }
                    currentPlanId={session?.Subscription?.plan?.id || null}
                  />
                </div>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
