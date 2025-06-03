import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { onGetProjects } from "@/actions/project";
import AnalysisClient from "@/features/analysis/components/AnalysisClient";

export default async function AnalysisPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user?.id) {
    return (
      <div className="flex items-center justify-center h-[50vh]">
        <p className="text-lg text-muted-foreground">
          Please sign in to view your projects.
        </p>
      </div>
    );
  }

  const projects = await onGetProjects(session.user.id);

  return <AnalysisClient projects={projects} user={session} />;
}
