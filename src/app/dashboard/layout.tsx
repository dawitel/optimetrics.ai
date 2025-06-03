import KBar from "@/components/kbar";
import AppSidebar from "@/components/layout/app-sidebar";
import Header from "@/components/layout/header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { UserProvider } from "@/context/UserContext";
import { auth } from "@/lib/auth";
import type { Metadata } from "next";
import { headers } from "next/headers";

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

  const user = session?.user;

  return (
    <KBar>
      <SidebarProvider defaultOpen={true}>
        <UserProvider user={user!}>
          <AppSidebar session={session} />
          <SidebarInset>
            <Header session={session} />
            {children}
          </SidebarInset>
        </UserProvider>
      </SidebarProvider>
    </KBar>
  );
}
