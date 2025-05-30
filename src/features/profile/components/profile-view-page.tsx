"use client";

import PageContainer from "@/components/layout/page-container";
import ProfileCreateForm from "./profile-create-form";
import { Profile } from "@prisma/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

interface ProfileViewPageProps {
  initialData:
    | (Profile & {
        country?: {
          id: string;
          name: string;
          createdAt: Date;
          updatedAt: Date;
        } | null;
        city?: {
          id: string;
          name: string;
          createdAt: Date;
          updatedAt: Date;
          countryId: string;
        } | null;
      })
    | null
    | undefined;
}

export default function ProfileViewPage({ initialData }: ProfileViewPageProps) {
  const router = useRouter();

  if (initialData) {
    return (
      <PageContainer>
        <Card className="w-full max-w-2xl mx-auto bg-white dark:bg-gray-800 shadow-lg rounded-xl">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-2xl font-semibold text-gray-800 dark:text-gray-100">
              Your Profile
            </CardTitle>
            <Button
              onClick={() => router.push("/dashboard/profile?edit=true")}
              className="h-10 text-sm bg-orange-500 text-white hover:bg-orange-600 dark:bg-orange-600 dark:hover:bg-orange-700 transition-colors duration-200"
            >
              Edit Profile
            </Button>
          </CardHeader>
          <CardContent className="space-y-4 text-gray-700 dark:text-gray-200">
            <div>
              <strong className="font-medium">Name:</strong>{" "}
              {initialData.firstName} {initialData.lastName}
            </div>
            <div>
              <strong className="font-medium">Email:</strong>{" "}
              {initialData.email}
            </div>
            {initialData.contactNumber && (
              <div>
                <strong className="font-medium">Contact Number:</strong>{" "}
                {initialData.contactNumber}
              </div>
            )}
            {initialData.country?.name && (
              <div>
                <strong className="font-medium">Country:</strong>{" "}
                {initialData.country.name}
              </div>
            )}
            {initialData.city?.name && (
              <div>
                <strong className="font-medium">City:</strong>{" "}
                {initialData.city.name}
              </div>
            )}
            <div>
              <strong className="font-medium">Notification Preference:</strong>{" "}
              {initialData.notificationPreference}
            </div>
            <div>
              <strong className="font-medium">Language Preference:</strong>{" "}
              {initialData.languagePreference}
            </div>
          </CardContent>
        </Card>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <div className="w-full max-w-2xl mx-auto space-y-4">
        <ProfileCreateForm initialData={null} />
      </div>
    </PageContainer>
  );
}
