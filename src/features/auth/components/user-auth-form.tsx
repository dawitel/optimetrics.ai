"use client";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { zodResolver } from "@hookform/resolvers/zod";
import { signIn, getSession } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { useState, useTransition, useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";
import GoogleSignInButton from "./google-auth-button";
import Link from "next/link";
import { cn } from "@/lib/utils";

const emailSchema = z.object({
  email: z.string().email({ message: "Enter a valid email address" }),
});

const signupSchema = z
  .object({
    name: z.string().min(2, { message: "Name must be at least 2 characters" }),
    password: z
      .string()
      .min(8, { message: "Password must be at least 8 characters" }),
    confirmPassword: z.string(),
    agreeToTerms: z.boolean().refine((val) => val === true, {
      message: "You must agree to the terms and conditions",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords must match",
    path: ["confirmPassword"],
  });

const signinSchema = z.object({
  password: z
    .string()
    .min(8, { message: "Password must be at least 8 characters" }),
});

type EmailFormValue = z.infer<typeof emailSchema>;
type SignupFormValue = z.infer<typeof signupSchema>;
type SigninFormValue = z.infer<typeof signinSchema>;

export default function UserAuthForm() {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl");
  const [step, setStep] = useState<"email" | "signup" | "signin">("email");
  const [email, setEmail] = useState("");
  const [isExistingUser, setIsExistingUser] = useState(false);
  const [authMethod, setAuthMethod] = useState<"oauth" | "password" | null>(
    null,
  );
  const [twoFAEnabled, setTwoFAEnabled] = useState(false);
  const [loading, startTransition] = useTransition();

  useEffect(() => {
    const debugSession = async () => {
      const session = await getSession();
      console.log("Client-side session on UserAuthForm mount:", session);
    };
    debugSession();
  }, []);

  const emailForm = useForm<EmailFormValue>({
    resolver: zodResolver(emailSchema),
    defaultValues: { email: "" },
  });

  const signupForm = useForm<SignupFormValue>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      name: "",
      password: "",
      confirmPassword: "",
      agreeToTerms: false,
    },
  });

  const signinForm = useForm<SigninFormValue>({
    resolver: zodResolver(signinSchema),
    defaultValues: { password: "" },
  });

  const onEmailSubmit = async (data: EmailFormValue) => {
    startTransition(async () => {
      try {
        const response = await fetch("/api/auth/check-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: data.email }),
        });

        const { exists, method, twoFAEnabled } = await response.json();
        setIsExistingUser(exists);
        setAuthMethod(method);
        setTwoFAEnabled(twoFAEnabled || false);
        setEmail(data.email);

        if (exists) {
          if (method === "oauth") {
            toast.info("Please sign in with Google.");
            return;
          } else if (method === "password") {
            setStep("signin");
            return;
          }
        } else {
          setStep("signup");
          toast.info("Please complete your signup.");
        }
      } catch (error) {
        toast.error("Failed to process email. Please try again.");
      }
    });
  };

  const onSignupSubmit = async (data: SignupFormValue) => {
    startTransition(async () => {
      const result = await signIn("credentials", {
        email,
        password: data.password,
        name: data.name,
        callbackUrl: "/pricing",
        redirect: false,
      });

      if (result?.error) {
        toast.error("Sign-up failed: " + result.error);
      } else {
        toast.success("Signed up successfully!");
        window.location.href = "/pricing";
      }
    });
  };

  const onSigninSubmit = async (data: SigninFormValue) => {
    startTransition(async () => {
      try {
        const result = await signIn("credentials", {
          email,
          password: data.password,
          callbackUrl: twoFAEnabled ? "/auth/verify-2fa" : "/dashboard",
          redirect: false,
        });

        if (result?.error) {
          toast.error("Sign-in failed: " + result.error);
        } else {
          toast.success("Signed in successfully!");
          window.location.href = twoFAEnabled
            ? "/auth/verify-2fa"
            : "/dashboard";
        }
      } catch (error) {
        toast.error("Invalid credentials. Please try again.");
      }
    });
  };

  const steps = [
    { id: "email", label: "Email" },
    { id: "signup", label: "Sign Up" },
    { id: "signin", label: "Sign In" },
  ];

  return (
    <div className="w-full space-y-6">
      <div className="flex justify-center gap-4 mb-6">
        {steps.map((s, idx) => (
          <div key={s.id} className="flex items-center gap-2">
            <div
              className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold",
                step === s.id
                  ? "bg-orange-500 text-white dark:bg-orange-600"
                  : "bg-gray-200 text-gray-600 dark:bg-gray-700 dark:text-gray-300",
                idx < steps.findIndex((st) => st.id === step) &&
                  "bg-orange-500 dark:bg-orange-600",
              )}
            >
              {idx + 1}
            </div>
            <span className="text-sm text-gray-700 dark:text-gray-200 hidden sm:block">
              {s.label}
            </span>
            {idx < steps.length - 1 && (
              <div className="w-6 h-1 bg-gray-200 dark:bg-gray-700 mx-2">
                <div
                  className={cn(
                    "h-full bg-orange-500 dark:bg-orange-600 transition-all duration-300",
                    idx < steps.findIndex((st) => st.id === step)
                      ? "w-full"
                      : "w-0",
                  )}
                />
              </div>
            )}
          </div>
        ))}
      </div>

      {step === "email" && (
        <Form {...emailForm}>
          <form
            onSubmit={emailForm.handleSubmit(onEmailSubmit)}
            className="space-y-4"
          >
            <FormField
              control={emailForm.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-gray-700 dark:text-gray-200">
                    Email
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="Enter your email..."
                      disabled={loading}
                      className="border-gray-300 mt-2 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-orange-500 focus:border-orange-500"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="text-red-500 dark:text-red-400" />
                </FormItem>
              )}
            />
            <Button
              disabled={loading}
              className="w-full mt-2 bg-orange-500 text-white font-semibold rounded-lg shadow-md hover:bg-orange-600 dark:bg-orange-600 dark:hover:bg-orange-700"
              type="submit"
            >
              {loading ? "Checking..." : "Continue with Email"}
            </Button>
          </form>
        </Form>
      )}

      {step === "signup" && (
        <Form {...signupForm}>
          <form
            onSubmit={signupForm.handleSubmit(onSignupSubmit)}
            className="space-y-4"
          >
            <FormField
              control={signupForm.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-gray-700 dark:text-gray-200">
                    Name
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="text"
                      placeholder="Enter your name"
                      disabled={loading}
                      className="border-gray-300 mt-2 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-orange-500 focus:border-orange-500"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="text-red-500 dark:text-red-400" />
                </FormItem>
              )}
            />
            <FormField
              control={signupForm.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-gray-700 dark:text-gray-200">
                    Password
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="password"
                      placeholder="Enter your password"
                      disabled={loading}
                      className="border-gray-300 mt-2 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-orange-500 focus:border-orange-500"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="text-red-500 dark:text-red-400" />
                </FormItem>
              )}
            />
            <FormField
              control={signupForm.control}
              name="confirmPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-gray-700 dark:text-gray-200">
                    Confirm Password
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="password"
                      placeholder="Confirm your password"
                      disabled={loading}
                      className="border-gray-300 mt-2 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-orange-500 focus:border-orange-500"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="text-red-500 dark:text-red-400" />
                </FormItem>
              )}
            />
            <FormField
              control={signupForm.control}
              name="agreeToTerms"
              render={({ field }) => (
                <FormItem className="flex items-center mt-3 gap-2">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      disabled={loading}
                      className="mt-2 border-gray-300 dark:border-gray-600 data-[state=checked]:bg-orange-500 dark:data-[state=checked]:bg-orange-600"
                    />
                  </FormControl>
                  <FormLabel className="text-sm text-gray-700 dark:text-gray-200">
                    I agree to the{" "}
                    <Link
                      href="/terms"
                      className="text-orange-500 dark:text-orange-400 hover:underline"
                    >
                      Terms of Service
                    </Link>{" "}
                    and{" "}
                    <Link
                      href="/privacy"
                      className="text-orange-500 dark:text-orange-400 hover:underline"
                    >
                      Privacy Policy
                    </Link>
                  </FormLabel>
                  <FormMessage className="text-red-500 dark:text-red-400" />
                </FormItem>
              )}
            />
            <Button
              disabled={loading}
              className="w-full bg-orange-500 text-white font-semibold rounded-lg shadow-md hover:bg-orange-600 dark:bg-orange-600 dark:hover:bg-orange-700"
              type="submit"
            >
              {loading ? "Signing Up..." : "Sign Up"}
            </Button>
          </form>
        </Form>
      )}

      {step === "signin" && (
        <Form {...signinForm}>
          <form
            onSubmit={signinForm.handleSubmit(onSigninSubmit)}
            className="space-y-4"
          >
            <FormField
              control={signinForm.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-gray-700 dark:text-gray-200">
                    Password
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="password"
                      placeholder="Enter your password"
                      disabled={loading}
                      className="border-gray-300 mt-2 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-orange-500 focus:border-orange-500"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="text-red-500 dark:text-red-400" />
                </FormItem>
              )}
            />
            <Button
              disabled={loading}
              className="w-full mt-2 bg-orange-500 text-white font-semibold rounded-lg shadow-md hover:bg-orange-600 dark:bg-orange-600 dark:hover:bg-orange-700"
              type="submit"
            >
              {loading ? "Signing In..." : "Sign In"}
            </Button>
          </form>
        </Form>
      )}

      {isExistingUser && authMethod === "oauth" && (
        <div className="space-y-4">
          <p className="text-center text-sm text-gray-700 dark:text-gray-200">
            Please sign in with Google.
          </p>
          <GoogleSignInButton />
        </div>
      )}

      {step === "email" && (
        <>
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-gray-300 dark:border-gray-600" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-gray-50 dark:bg-gray-800 text-muted-foreground px-2">
                Or continue with
              </span>
            </div>
          </div>
          <GoogleSignInButton />
        </>
      )}
    </div>
  );
}
