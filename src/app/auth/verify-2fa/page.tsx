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
    <div className="relative min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 transition-colors duration-300">
      <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[450px]">
        <div className="flex flex-col space-y-2 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-gray-800 dark:text-gray-100">
            Set Up Two-Factor Authentication
          </h1>
          <p className="text-muted-foreground text-sm">
            Enhance your account security by enabling 2FA. You can skip this
            step and set it up later in your profile.
          </p>
        </div>
        <TwoFASetupForm email={session.user.email!} />
      </div>
    </div>
  );
}
