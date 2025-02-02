import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Apple, GithubIcon } from "lucide-react";

const SignIn = () => {
  return (
    <div className="flex-1 py-28 md:px-16 w-full max-w-md">
      <div className="flex flex-col gap-6">
        <h1 className="text-3xl font-bold text-orange-600 text-center">
          Welcome Back
        </h1>

        <div className="flex flex-col gap-4">
          <Button
            variant="outline"
            className="gap-2 bg-white hover:bg-orange-50"
          >
            <GithubIcon className="w-4 h-4" />
            <span className="text-ghost">Continue with Google</span>
          </Button>

          <Button
            variant="outline"
            className="gap-2 bg-white hover:bg-orange-50"
          >
            <Apple className="w-4 h-4" />
            <span className="text-ghost">Continue with Apple</span>
          </Button>
        </div>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-300"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-white text-gray-500">
              Or sign in with email
            </span>
          </div>
        </div>

        <form className="flex flex-col gap-4">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-gray-700">
              Email
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="john@example.com"
              className="focus-visible:ring-orange-400"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="text-gray-700">
              Password
            </Label>
            <Input
              id="password"
              type="password"
              className="focus-visible:ring-orange-400"
              required
            />
          </div>

          <div className="flex justify-end">
            <a
              href="/forgot-password"
              className="text-sm font-medium text-orange-400 hover:underline"
            >
              Forgot Password?
            </a>
          </div>

          <Button
            type="submit"
            className="w-full bg-orange-400 hover:bg-orange-500 text-white"
          >
            Sign In
          </Button>
        </form>

        <p className="text-center text-sm text-gray-600">
          Don't have an account?{" "}
          <a
            href="/auth/sign-up"
            className="font-semibold text-orange-400 hover:underline"
          >
            Create account
          </a>
        </p>
      </div>
    </div>
  );
};

export default SignIn;
