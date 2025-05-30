import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import TwoFASetupForm from "@/features/auth/components/twofa-setup-form";

export default async function TwoFAPage() {
  const session = await auth();

  if (!session?.user) {
    return redirect("/auth/sign-in");
  }

  if (session.user.twoFAEnabled) {
    return redirect("/dashboard");
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 px-4 py-8 transition-colors duration-300">
      <div className="w-full max-w-md sm:max-w-lg md:max-w-xl bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 sm:p-8">
        <div className="text-center space-y-3">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-gray-800 dark:text-gray-100">
            Set Up Two-Factor Authentication
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Enhance your account security by enabling 2FA. You can skip this
            step and set it up later in your profile.
          </p>
        </div>
        <TwoFASetupForm email={session.user.email!} />
      </div>
    </div>
  );
}
