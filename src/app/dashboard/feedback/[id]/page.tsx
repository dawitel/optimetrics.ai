import { getReport } from "@/actions/feedback-actions";
import FeedbackViewClient from "@/features/feedback/components/FeedbackViewClient";

export default async function FeedbackViewPage({
  searchParams,
}: {
  searchParams: Promise<{
    id?: string;
    [key: string]: string | undefined;
  }>;
}) {
  const params = await searchParams;

  let report = null;
  let isLoading = true;

  try {
    report = await getReport(params.id!);
    isLoading = false;
  } catch (error) {
    console.error("Failed to fetch report:", error);
    isLoading = false;
  }

  return <FeedbackViewClient report={report} isLoading={isLoading} />;
}
