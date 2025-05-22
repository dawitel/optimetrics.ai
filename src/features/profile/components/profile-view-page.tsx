// src/features/profile/components/profile-view-page.tsx
"use client";

import PageContainer from "@/components/layout/page-container";
import ProfileCreateForm from "./profile-create-form";
import { Profile } from "@prisma/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

interface ProfileViewPageProps {
  initialData:
    | (Profile & { country?: { name: string }; city?: { name: string } })
    | null;
}

export default function ProfileViewPage({ initialData }: ProfileViewPageProps) {
  const router = useRouter();

  if (initialData) {
    return (
      <PageContainer>
        <Card>
          <CardHeader>
            <CardTitle>Your Profile</CardTitle>
            <Button onClick={() => router.push("/dashboard/profile?edit=true")}>
              Edit Profile
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <strong>Name:</strong> {initialData.firstName}{" "}
                {initialData.lastName}
              </div>
              <div>
                <strong>Email:</strong> {initialData.email}
              </div>
              {initialData.contactNumber && (
                <div>
                  <strong>Contact Number:</strong> {initialData.contactNumber}
                </div>
              )}
              {initialData.country?.name && (
                <div>
                  <strong>Country:</strong> {initialData.country.name}
                </div>
              )}
              {initialData.city?.name && (
                <div>
                  <strong>City:</strong> {initialData.city.name}
                </div>
              )}
              <div>
                <strong>Notification Preference:</strong>{" "}
                {initialData.notificationPreference}
              </div>
              <div>
                <strong>Language Preference:</strong>{" "}
                {initialData.languagePreference}
              </div>
            </div>
          </CardContent>
        </Card>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <div className="space-y-4">
        <ProfileCreateForm initialData={null} />
      </div>
    </PageContainer>
  );
}
