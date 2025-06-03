"use client";

import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { initiatePlanSubscription } from "@/actions";

interface PricingCardProps {
  planId: string;
  priceId: string;
  amount: number;
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
}

export function PricingCardButton({
  planId,
  priceId,
  amount,
  userId,
  email,
  firstName,
  lastName,
}: PricingCardProps) {
  const handlePlanSelection = async () => {
    const result = await initiatePlanSubscription({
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
      }
      toast.success("Standard plan selected");
    } else {
      toast.error(result.error || "Failed to initiate payment");
    }
  };

  return (
    <Button
      variant="outline"
      className="w-full border-orange-500 text-orange-600 dark:text-orange-400 hover:bg-orange-500/10 transition-colors"
      onClick={handlePlanSelection}
    >
      Get Started
    </Button>
  );
}
