"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Check, Clock, Crown, Mail, MapPin, Shield } from "lucide-react";
import { useEffect, useState } from "react";
import { UserProfile } from "types";
import TwoFAModal from "./two-fa-modal";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import clsx from "clsx";
import { getUserSubscription } from "@/actions";
import { UpgradePlanButton } from "@/features/payment/components/upgrade-plan-button";
import { pricingCards } from "@/constants/landing-page";

interface ProfileCardProps {
  user: UserProfile;
}

export default function ProfileCard({ user }: ProfileCardProps) {
  const [is2FAModalOpen, setIs2FAModalOpen] = useState(false);
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
  const [mode, setMode] = useState<"enable" | "disable">("enable");
  const [isLoading, setIsLoading] = useState(false);
  const [currentPlanId, setCurrentPlanId] = useState<string | null>(null);

  useEffect(() => {
    setMode(user.twoFactorEnabled ? "disable" : "enable");
    async function fetchSubscription() {
      const subscription = await getUserSubscription();
      if (subscription.success) {
        setCurrentPlanId(subscription.data?.planId as string);
      }
    }
    fetchSubscription();
  }, [user.twoFactorEnabled]);

  const planName = user.Subscription?.plan?.name || "No Plan";
  const planStatus = user.Subscription?.status || "N/A";
  const planPrice = user.Subscription?.price
    ? `$${user.Subscription.price.amount.toFixed(2)}/${user.Subscription.price.interval.toLowerCase()}`
    : "";
  let crownColor = "text-orange-900 dark:text-black";
  if (
    planName.toLowerCase().includes("pro") ||
    planName.toLowerCase().includes("standard")
  ) {
    crownColor = "text-gray-400 dark:text-black";
  } else if (
    planName.toLowerCase().includes("premium") ||
    planName.toLowerCase().includes("enterprise")
  ) {
    crownColor = "text-yellow-500 dark:text-black";
  }

  return (
    <>
      <Card
        className="w-full max-w-2xl bg-white/90 dark:bg-gray-800/90 border border-gray-300 dark:border-gray-600 overflow-hidden shadow-lg transition-all duration-300 hover:shadow-xl"
        role="region"
        aria-label="User Profile"
      >
        <CardHeader className="relative p-0">
          <div className="h-32 bg-gradient-to-r from-gray-200/50 to-gray-300/50 dark:from-gray-700/50 dark:to-gray-800/50"></div>
          <div className="absolute -bottom-12 left-6">
            <Avatar className="h-24 w-24 border-4 border-white dark:border-gray-800 shadow-md">
              <AvatarImage src={user.image || ""} alt={user.name || "User"} />
              <AvatarFallback className="text-4xl font-bold bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200">
                {user.name?.charAt(0) || "U"}
              </AvatarFallback>
            </Avatar>
          </div>
        </CardHeader>
        <CardContent className="pt-16 px-6 pb-8">
          <div className="space-y-2">
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">
              {user.name || "Unknown User"}
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {user.email || "No email provided"}
            </p>
          </div>
          <div className="flex items-center gap-3 mt-4 flex-wrap">
            <Badge
              variant="outline"
              className={`flex items-center gap-1 border-gray-300 dark:border-gray-600 ${
                user.emailVerified
                  ? "text-green-600 dark:text-green-400"
                  : "text-red-600 dark:text-red-400"
              }`}
            >
              <Check className="h-3 w-3" />
              {user.emailVerified ? "Verified" : "Not Verified"}
            </Badge>
            <Badge
              variant="outline"
              className="flex items-center gap-1 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300"
            >
              <Clock className="h-3 w-3" />
              Member since {user.createdAt?.getFullYear() || "N/A"}
            </Badge>
            <Badge
              variant="outline"
              className={`flex items-center gap-1 border-gray-300 dark:border-gray-600 ${
                user.twoFactorEnabled
                  ? "text-green-600 dark:text-green-400"
                  : "text-orange-600 dark:text-orange-400"
              }`}
            >
              <Shield className="h-3 w-3" />
              2FA {user.twoFactorEnabled ? "Enabled" : "Disabled"}
            </Badge>
          </div>
          <Separator className="my-6 bg-gray-200 dark:bg-gray-700" />
          <div className="space-y-4">
            <div className="flex items-start gap-3 transition-colors duration-200 hover:text-gray-900 dark:hover:text-white">
              <MapPin className="h-5 w-5 text-gray-500 dark:text-gray-400 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Location
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {user.profile?.city?.name && user.profile?.country?.name
                    ? `${user.profile.city.name}, ${user.profile.country.name}`
                    : "New York, USA"}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 transition-colors duration-200 hover:text-gray-900 dark:hover:text-white">
              <Mail className="h-5 w-5 text-gray-500 dark:text-gray-400 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Email
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {user.email || "No email provided"}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 transition-colors duration-200 hover:text-gray-900 dark:hover:text-white">
              <Shield className="h-5 w-5 text-gray-500 dark:text-gray-400 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Account Security
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  2FA {user.twoFactorEnabled ? "Enabled" : "Disabled"}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 transition-colors duration-200 hover:text-gray-900 dark:hover:text-white">
              <Crown className={`h-5 w-5 dark:text-orange-400 mt-0.5`} />
              <div>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Subscription Plan
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {planName} {planPrice && `(${planPrice})`}{" "}
                  {planStatus !== "N/A" && `(${planStatus})`}
                </p>
              </div>
            </div>
          </div>
          <div className="mt-6 flex gap-4">
            <Button
              onClick={() => {
                setIsLoading(true);
                setIs2FAModalOpen(true);
                setTimeout(() => setIsLoading(false), 300);
              }}
              disabled={isLoading}
              className="flex-1 bg-orange-500 text-white dark:text-black hover:bg-orange-600 dark:bg-orange-600 dark:hover:bg-orange-700 transition-colors duration-200"
              aria-label="Manage Two-Factor Authentication"
            >
              {isLoading ? "Opening..." : "Manage 2FA"}
            </Button>
            <Button
              onClick={() => setIsUpgradeModalOpen(true)}
              className="flex-1 bg-gradient-to-r from-yellow-400 dark:text-black to-orange-500 text-white hover:from-yellow-500 hover:to-orange-600 transition-colors duration-200"
              aria-label="Upgrade Subscription Plan"
            >
              <Crown className={`h-4 w-4 mr-2 ${crownColor}`} />
              Upgrade Plan
            </Button>
          </div>
          <TwoFAModal
            isOpen={is2FAModalOpen}
            onClose={() => setIs2FAModalOpen(false)}
            mode={mode}
          />
        </CardContent>
      </Card>

      <Dialog open={isUpgradeModalOpen} onOpenChange={setIsUpgradeModalOpen}>
        <DialogContent className="max-w-5xl w-full p-6 bg-white/90 dark:bg-gray-800/90 border border-gray-300 dark:border-gray-600 rounded-lg shadow-2xl">
          <DialogHeader className="relative">
            <DialogTitle className="text-2xl font-bold text-gray-900 dark:text-white text-center">
              Upgrade Your Plan from {planName}
            </DialogTitle>
          </DialogHeader>
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
            {pricingCards.map((card) => (
              <Card
                key={card.title}
                className={clsx(
                  "flex flex-col justify-between bg-white dark:bg-gray-900 shadow-md hover:shadow-xl transition-shadow duration-300",
                  {
                    "border-orange-500 border-2 shadow-lg dark:border-orange-400":
                      card.planId === currentPlanId,
                  },
                )}
                role="region"
                aria-label={`${card.title} Pricing Plan`}
              >
                <CardHeader>
                  <h3 className="text-xl font-semibold text-orange-600 dark:text-orange-400">
                    {card.title}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    {card.description}
                  </p>
                </CardHeader>
                <CardContent>
                  <span className="text-3xl font-bold text-gray-800 dark:text-gray-100">
                    {card.price}
                  </span>
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    {" "}
                    / month
                  </span>
                </CardContent>
                <CardContent className="flex-1">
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
                </CardContent>
                <CardContent>
                  <UpgradePlanButton
                    planId={card.planId}
                    priceId={card.priceId}
                    amount={card.amount}
                    userId={user.id}
                    email={user.email}
                    firstName={
                      user.profile?.firstName ||
                      user.name?.split(" ")[0] ||
                      "User"
                    }
                    lastName={
                      user.profile?.lastName || user.name?.split(" ")[1] || ""
                    }
                    currentPlanId={currentPlanId}
                  />
                </CardContent>
              </Card>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
