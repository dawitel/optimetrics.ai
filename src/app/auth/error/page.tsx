import { Button } from "@/components/ui/button";
import Link from "next/link";

export default async function AuthErrorPage({
  searchParams,
}: {
  searchParams: { error?: string };
}) {
  const error = (await searchParams.error) || "Unknown error";

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <div className="mx-auto max-w-md text-center">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 mb-4">
          Authentication Error
        </h1>
        <p className="text-gray-600 dark:text-gray-300 mb-6">
          An error occurred during authentication: {error}
        </p>
        <p className="text-gray-600 dark:text-gray-300 mb-6">
          Please try again or contact support if the issue persists.
        </p>
        <Button asChild>
          <Link href="/auth/sign-in">Return to Sign In</Link>
        </Button>
      </div>
    </div>
  );
}
