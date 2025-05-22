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
import { zodResolver } from "@hookform/resolvers/zod";
import { signIn } from "next-auth/react";
import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";

const totpSchema = z.object({
  otp: z.string().min(6, { message: "TOTP must be 6 digits" }).max(6),
});

type TOTPFormValue = z.infer<typeof totpSchema>;

interface UserTOTPFormProps {
  email: string;
}

export default function UserTOTPForm({ email }: UserTOTPFormProps) {
  const [loading, startTransition] = useTransition();

  const form = useForm<TOTPFormValue>({
    resolver: zodResolver(totpSchema),
    defaultValues: { otp: "" },
  });

  const onSubmit = async (data: TOTPFormValue) => {
    startTransition(async () => {
      try {
        const result = await signIn("credentials", {
          email,
          otp: data.otp,
          redirect: false,
          callbackUrl: "/dashboard",
        });

        if (result?.error) {
          toast.error("Invalid TOTP: " + result.error);
        } else {
          toast.success("TOTP verified successfully!");
          window.location.href = "/dashboard";
        }
      } catch (error) {
        toast.error("Failed to verify TOTP. Please try again.");
      }
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="otp"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-gray-700 dark:text-gray-200">
                TOTP Code
              </FormLabel>
              <FormControl>
                <Input
                  type="text"
                  placeholder="Enter 6-digit TOTP"
                  disabled={loading}
                  className="border-gray-300 mt-2 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-orange-500 focus:border-orange-500"
                  maxLength={6}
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
          {loading ? "Verifying..." : "Verify TOTP"}
        </Button>
      </form>
    </Form>
  );
}
