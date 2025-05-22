// src/app/dashboard/profile/page.tsx
import { SearchParams } from "nuqs/server";
import ProfileViewPage from "@/features/profile/components/profile-view-page";
import { getUserProfile } from "@/actions/profile";

type PageProps = {
  searchParams: Promise<SearchParams>;
};

export const metadata = {
  title: "Dashboard : Profile",
};

export default async function Page({ searchParams }: PageProps) {
  const profileResult = await getUserProfile();
  const initialData = profileResult.success ? profileResult.data : null;

  return <ProfileViewPage initialData={initialData} />;
}
