"use client";

import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { updatePlanSubscription } from "@/actions";

interface UpgradePlanButtonProps {
  planId: string;
  priceId: string;
  amount: number;
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
  currentPlanId: string | null;
}

export function UpgradePlanButton({
  planId,
  priceId,
  amount,
  userId,
  email,
  firstName,
  lastName,
  currentPlanId,
}: UpgradePlanButtonProps) {
  const isCurrentPlan = planId === currentPlanId;
  console.log("currentPlanId", currentPlanId);
  const handleUpgrade = async () => {
    const result = await updatePlanSubscription({
      planId,
      priceId,
      amount,
      userId,
      email,
      firstName,
      lastName,
    });

    if (result.success) {
      if (result.checkoutUrl) {
        toast.success("Payment initiated successfully");
        window.location.href = result.checkoutUrl;
      } else if (result.redirectUrl) {
        toast.success(`Plan updated successfully`);
        window.location.href = result.redirectUrl;
      }
    } else {
      toast.error(result.error || "Failed to process plan upgrade");
    }
  };

  return (
    <Button
      variant="outline"
      className="w-full border-orange-500 text-orange-600 dark:text-orange-400 hover:bg-orange-500/10 transition-colors duration-200"
      onClick={handleUpgrade}
      disabled={isCurrentPlan}
      aria-label={isCurrentPlan ? "Current Plan" : `Upgrade to ${planId} Plan`}
    >
      {isCurrentPlan ? "Current Plan" : "Upgrade Now"}
    </Button>
  );
}
