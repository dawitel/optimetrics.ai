import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { getFeedbacks } from "@/actions/feedback-actions";
import { Report } from "types";
import FeedbackClient from "@/features/feedback/components/FeedbackClient";

export default async function FeedbackPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user?.id) {
    return (
      <div className="flex items-center justify-center h-[50vh]">
        <p className="text-lg text-muted-foreground">
          Please sign in to provide feedback.
        </p>
      </div>
    );
  }

  let reports: Report[] = [];
  let isLoading = true;

  try {
    reports = await getFeedbacks();
    isLoading = false;
  } catch (error) {
    console.error("Failed to fetch reports:", error);
    isLoading = false;
  }

  return <FeedbackClient reports={reports} isLoading={isLoading} />;
}
