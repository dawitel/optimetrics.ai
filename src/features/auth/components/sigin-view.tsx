// app/auth/sign-in/page.tsx
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Metadata } from "next";
import Link from "next/link";
import UserAuthForm from "./user-auth-form";

export const metadata: Metadata = {
  title: "Sign In - OptimetricsAI",
  description: "Sign in to access your AI-powered marketing site analysis.",
};

export default function SignInViewPage({ stars }: { stars: number }) {
  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 transition-colors duration-300 md:grid lg:grid-cols-2 lg:px-0">
      {/* Left Panel (Hidden on Mobile) */}
      <div className="relative hidden h-full flex-col p-10 text-white lg:flex dark:border-r border-gray-200 dark:border-gray-700 bg-gradient-to-br from-orange-500/90 to-yellow-500/90">
        <div className="relative z-20 flex items-center text-lg font-bold text-white">
          <Link
            href="/"
            className="text-2xl font-bold text-white tracking-tight hover:text-orange-600 transition-colors"
          >
            OptimetricsAI
          </Link>
        </div>
        <div className="relative z-20 mt-auto">
          <blockquote className="space-y-4">
            <p className="text-lg">
              “OptimetricsAI transformed how I analyze my marketing site’s
              performance—fast, actionable insights!”
            </p>
            <footer className="text-sm">Jane Doe, Marketing Lead</footer>
          </blockquote>
        </div>
      </div>

      {/* Right Panel (Sign-In Form) */}
      <div className="flex h-full items-center p-4 lg:p-8">
        <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[400px]">
          {/* Back to Home Link */}
          <Link
            href="/"
            className={cn(
              buttonVariants({ variant: "ghost" }),
              "absolute top-4 right-4 md:top-8 md:right-8 text-gray-600 dark:text-gray-300 hover:text-orange-500 dark:hover:text-orange-400",
            )}
          >
            Back to Home
          </Link>

          {/* Form Header */}
          <div className="flex flex-col space-y-2 text-center">
            <h1 className="text-3xl font-bold tracking-tight text-gray-800 dark:text-gray-100">
              Sign In to OptimetricsAI
            </h1>
            <p className="text-muted-foreground text-sm">
              Access your personalized marketing site analysis
            </p>
          </div>

          {/* Auth Form */}
          <UserAuthForm />
        </div>
      </div>
    </div>
  );
}
