import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { pricingCards } from "@/constants/landing-page";
import Script from "next/script";
import Loader from "@/components/loader";
import { getUserSubscription } from "@/actions";

export default async function Dashboard() {
  const session = await auth();

  if (!session?.user) {
    return redirect("/");
  }

  const subscriptionResult = await getUserSubscription();

  if (!subscriptionResult.success || !subscriptionResult.data) {
    return redirect("/pricing");
  }

  const { planId, status } = subscriptionResult.data;
  const plan = pricingCards.find((card) => card.planId === planId);
  const planDetails = {
    planId,
    title: plan?.title || "Unknown",
    status,
  };

  return (
    <>
      <Script id="set-plan-localstorage">
        {`
          localStorage.setItem('userPlan', JSON.stringify(${JSON.stringify(planDetails)}));
        `}
      </Script>
      <Loader />
      {redirect("/dashboard/overview")}
    </>
  );
}
