import { Button } from "@/components/ui/button";
import Link from "next/link";

export default async function AuthErrorPage({
  searchParams,
}: {
  searchParams: Promise<{
    code?: string;
    error?: string;
    search?: string;
    [key: string]: string | undefined;
  }>;
}) {
  const params = await searchParams;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 px-4 py-8 transition-colors duration-300">
      <div className="w-full max-w-md bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 sm:p-8 text-center space-y-6">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-gray-800 dark:text-gray-100">
          Authentication Error
        </h1>
        <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
          An error occurred during authentication: {params.error}
        </p>
        <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
          Please try again or contact support if the issue persists.
        </p>
        <Button
          asChild
          className="w-full sm:w-auto h-12 text-sm sm:text-base rounded-lg bg-orange-500 font-semibold text-white shadow-md hover:bg-orange-600 dark:bg-orange-600 dark:hover:bg-orange-700 transition-colors duration-200"
        >
          <Link href="/auth/sign-in">Return to Sign In</Link>
        </Button>
      </div>
    </div>
  );
}
