import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { getReport } from "@/actions/report";
import { Report } from "types";
import ReportViewClient from "@/features/reports/components/ReportViewClient";

export default async function ReportViewPage({
  searchParams,
}: {
  searchParams: Promise<{
    id?: string;
    [key: string]: string | undefined;
  }>;
}) {
  const params = await searchParams;
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user?.id) {
    return (
      <div className="flex items-center justify-center h-[50vh]">
        <p className="text-lg text-muted-foreground">
          Please sign in to view this report.
        </p>
      </div>
    );
  }

  let report: Report | null = null;
  let isLoading = true;

  try {
    report = await getReport(params.id!);
    isLoading = false;
  } catch (error) {
    console.error("Failed to fetch report:", error);
    isLoading = false;
  }

  return <ReportViewClient report={report} isLoading={isLoading} />;
}
