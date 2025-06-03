import { getUserProfile } from "@/actions/profile";
import ProfileCard from "@/features/profile/components/profile-card";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export const metadata = {
  title: "Dashboard - Profile",
};

export default async function ProfilePage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user?.id) {
    return (
      <div className="flex items-center justify-center h-[50vh]">
        <p className="text-lg text-muted-foreground">
          Please sign in to view your profile.
        </p>
      </div>
    );
  }

  const userProfile = await getUserProfile(session?.user.id);

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <ProfileCard user={userProfile} />
    </div>
  );
}
