import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { onGetDashboardOverview } from "@/actions/project";
import { ClientOverView } from "@/features/overview/components/ClientOverView";
import { getUserProfile } from "@/actions/profile";

export default async function OverViewLayout() {
  const userSession = await auth.api.getSession({
    headers: await headers(),
  });

  if (!userSession) {
    return <div>Unauthorized</div>;
  }

  const projects = await onGetDashboardOverview(userSession?.user?.id || "");
  const userProfile = await getUserProfile(userSession?.user.id);
  let isModalOpen = false;
  if (!projects || projects.data.length === 0) {
    isModalOpen = true;
  }

  return (
    <ClientOverView
      projects={projects || { data: [] }}
      session={userSession}
      isModalOpen={isModalOpen}
      projectId={projects?.data[0]?.project.id || ""}
      userProfile={userProfile}
    />
  );
}
