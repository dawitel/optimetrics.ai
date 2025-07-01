"use client";

import React, { useEffect, useState } from "react";
import { SidebarTrigger } from "../ui/sidebar";
import { Separator } from "../ui/separator";
import { Breadcrumbs } from "../breadcrumbs";
import SearchInput from "../search-input";
import { UserNav } from "./user-nav";
import ThemeToggle from "./ThemeToggle/theme-toggle";
import { Notifications } from "../Notifications";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { Crown, Check, AlertTriangle } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../ui/dialog";
import clsx from "clsx";
import { getUserSubscription } from "@/actions";
import { UpgradePlanButton } from "@/features/payment/components/upgrade-plan-button";
import { pricingCards } from "@/constants/landing-page";
import { UserProfile } from "types";
import { getMaintenanceStatus } from "@/actions/app-config";

interface HeaderProps {
  session: UserProfile;
  userPlan?: string;
  initialMaintenance?: {
    maintenanceMode: boolean;
    maintenanceMessage: string;
  };
}

export default function Header({
  session,
  userPlan,
  initialMaintenance = { maintenanceMode: false, maintenanceMessage: "" },
}: HeaderProps) {
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
  const [currentPlanId, setCurrentPlanId] = useState<string | null>(null);
  const [maintenance, setMaintenance] = useState(initialMaintenance);
  const isUltimatePlan = userPlan?.toLowerCase().includes("ultimate");

  useEffect(() => {
    async function fetchSubscription() {
      const subscription = await getUserSubscription();
      if (subscription.success) {
        setCurrentPlanId(subscription.data?.planId as string);
      }
    }
    fetchSubscription();

    const interval = setInterval(async () => {
      const status = await getMaintenanceStatus();
      setMaintenance({
        maintenanceMode: status.maintenanceMode,
        maintenanceMessage: status.maintenanceMessage,
      });
    }, 300000);

    return () => clearInterval(interval);
  }, []);

  return (
    <>
      {maintenance.maintenanceMode && (
        <div className="w-full bg-yellow-500 dark:bg-yellow-600 text-black text-center py-2 px-4">
          <div className="container mx-auto flex items-center justify-center gap-2">
            <AlertTriangle className="h-5 w-5 flex-shrink-0" />
            <span className="text-sm md:text-base">
              {maintenance.maintenanceMessage}
            </span>
          </div>
        </div>
      )}

      <header className="flex h-16 shrink-0 items-center justify-between gap-2 ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 transition-colors duration-300 pt-2">
        <div className="flex items-center gap-2 px-4 bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 transition-colors duration-300">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 h-4" />
          <Breadcrumbs />
        </div>

        <div className="flex items-center gap-2 px-4">
          <div className="hidden md:flex items-center gap-2">
            {!isUltimatePlan && (
              <Button
                onClick={() => setIsUpgradeModalOpen(true)}
                variant="ghost"
                className="flex items-center gap-2"
              >
                <Badge
                  variant="outline"
                  className="gap-1 border-gray-300 dark:border-gray-600 text-yellow-500 dark:text-yellow-400 w-[130px] py-3"
                >
                  <Crown className="h-4 w-4" />
                  Upgrade Plan
                </Badge>
              </Button>
            )}
            <SearchInput />
          </div>
          <Notifications />
          <UserNav session={session} />
          <ThemeToggle />
        </div>
      </header>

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
                      card.planId === currentPlanId,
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
                    currentPlanId={currentPlanId}
                  />
                </div>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
