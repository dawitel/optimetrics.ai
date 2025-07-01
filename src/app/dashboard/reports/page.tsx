import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { getReports } from "@/actions/report";
import { Report } from "types";
import ReportsClient from "@/features/reports/components/ReportsClient";
import { getUserProfile } from "@/actions/profile";

export default async function ReportsPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user?.id) {
    return (
      <div className="flex items-center justify-center h-[50vh]">
        <p className="text-lg text-muted-foreground">
          Please sign in to view your reports.
        </p>
      </div>
    );
  }

  let reports: Report[] = [];
  let isLoading = true;

  try {
    reports = await getReports(session.user.id);
    isLoading = false;
  } catch (error) {
    console.error("Failed to fetch reports:", error);
    isLoading = false;
  }
  const userProfile = await getUserProfile(session?.user.id);

  return (
    <ReportsClient reports={reports} isLoading={isLoading} user={userProfile} />
  );
}
