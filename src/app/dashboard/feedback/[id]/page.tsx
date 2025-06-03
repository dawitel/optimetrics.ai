import { getReport } from "@/actions/feedback-actions";
import FeedbackViewClient from "@/features/feedback/components/FeedbackViewClient";

export default async function FeedbackViewPage({
  params,
}: {
  params: { id: string };
}) {
  const { id } = await params;

  let report = null;
  let isLoading = true;

  try {
    report = await getReport(id);
    isLoading = false;
  } catch (error) {
    console.error("Failed to fetch report:", error);
    isLoading = false;
  }

  return <FeedbackViewClient report={report} isLoading={isLoading} />;
}
