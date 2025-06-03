"use client";

import dynamic from "next/dynamic";

const TwoFASetupForm = dynamic(
  () => import("@/features/auth/components/twofa-setup-form"),
  {
    ssr: false,
  },
);

export default function Verify2FAPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <div className="w-full max-w-md p-4">
        <h1 className="text-2xl font-bold text-center text-gray-800 dark:text-gray-100 mb-6">
          Set Up Two-Factor Authentication
        </h1>
        <TwoFASetupForm />
      </div>
    </div>
  );
}
