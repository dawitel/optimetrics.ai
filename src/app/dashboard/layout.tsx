import { getMaintenanceStatus } from "@/actions/app-config";
import { getUserProfile } from "@/actions/profile";
import KBar from "@/components/kbar";
import AppSidebar from "@/components/layout/app-sidebar";
import Header from "@/components/layout/header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { UserProvider } from "@/context/UserContext";
import { auth } from "@/lib/auth";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Dashboard - Optimetrics.ai",
};

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (!session) {
    return redirect("/auth/sign-in");
  }

  const user = session?.user;
  const userProfile = await getUserProfile(session?.user.id);
  const maintenanceStatus = await getMaintenanceStatus();
  return (
    <KBar>
      <SidebarProvider defaultOpen={true}>
        <UserProvider user={user!}>
          <AppSidebar session={session} />
          <SidebarInset>
            <Header
              session={userProfile}
              userPlan={userProfile?.Subscription?.plan.name.toLocaleLowerCase()}
              initialMaintenance={{
                maintenanceMode: maintenanceStatus.maintenanceMode,
                maintenanceMessage: maintenanceStatus.maintenanceMessage,
              }}
            />
            {children}
          </SidebarInset>
        </UserProvider>
      </SidebarProvider>
    </KBar>
  );
}
