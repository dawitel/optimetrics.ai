import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import TwoFAVerifyForm from "@/features/auth/components/twofa-verify-form";

export default async function TwoFAVerifyPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  console.log(session);
  if (!session) {
    redirect("/auth/sign-in");
  }

  if (!session.user.twoFactorEnabled) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 px-4 py-8 transition-colors duration-300">
      <div className="w-full max-w-md sm:max-w-lg md:max-w-xl bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 sm:p-8">
        <div className="text-center space-y-3">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-gray-800 dark:text-gray-100">
            Verify Two-Factor Authentication
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Enter the code from your authenticator app or a backup code to
            continue.
          </p>
        </div>
        <TwoFAVerifyForm />
      </div>
    </div>
  );
}
