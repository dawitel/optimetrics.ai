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
import { authClient } from "@/lib/auth-client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";

const totpSchema = z.object({
  code: z
    .string()
    .min(6, { message: "Code must be at least 6 characters" })
    .regex(/^\d{6}$|^[0-9a-f]{10}$/, {
      message: "Enter a 6-digit TOTP code or a 10-character backup code",
    }),
});

type VerifyFormValue = { code: string };

export default function TwoFAVerifyForm() {
  const [loading, startTransition] = useTransition();
  const [useBackupCode, setUseBackupCode] = useState(false);
  const router = useRouter();

  const form = useForm<VerifyFormValue>({
    resolver: zodResolver(totpSchema),
    defaultValues: { code: "" },
  });

  const onSubmit = async (data: VerifyFormValue) => {
    startTransition(async () => {
      try {
        let result;
        if (useBackupCode) {
          result = await authClient.twoFactor.verifyBackupCode({
            code: data.code,
            trustDevice: true,
          });
        } else {
          result = await authClient.twoFactor.verifyTotp({
            code: data.code,
            trustDevice: true,
          });
        }
        if (result.error) {
          toast.error(result.error.message);
          return;
        }
        toast.success("2FA verified successfully!");
        router.push("/dashboard");
      } catch (error) {
        toast.error("Failed to verify 2FA. Please try again.");
      }
    });
  };

  return (
    <div className="mt-6 space-y-6">
      <div className="space-y-3">
        <p className="text-sm text-gray-700 dark:text-gray-200 leading-relaxed">
          Enter the 6-digit code from your authenticator app or a backup code to
          verify your identity.
        </p>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="code"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-gray-700 dark:text-gray-200">
                    {useBackupCode ? "Backup Code" : "TOTP Code"}
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="text"
                      placeholder={
                        useBackupCode
                          ? "Enter 10-character backup code"
                          : "Enter 6-digit TOTP"
                      }
                      disabled={loading}
                      className="h-12 text-sm sm:text-base rounded-lg border-gray-300 bg-white text-gray-900 focus:border-orange-500 focus:ring-2 focus:ring-orange-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 transition-all duration-200"
                      maxLength={useBackupCode ? 10 : 6}
                      inputMode={useBackupCode ? "text" : "numeric"}
                      autoComplete="one-time-code"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="text-xs text-red-500 dark:text-red-400" />
                </FormItem>
              )}
            />
            <Button
              disabled={loading}
              className="w-full h-12 mt-3 text-sm sm:text-base rounded-lg bg-orange-500 font-semibold text-white shadow-md hover:bg-orange-600 dark:bg-orange-600 dark:hover:bg-orange-700 transition-colors duration-200"
              type="submit"
            >
              {loading ? "Verifying..." : "Verify"}
            </Button>
          </form>
        </Form>
        <Button
          variant="link"
          onClick={() => setUseBackupCode(!useBackupCode)}
          className="w-full text-sm text-orange-500 dark:text-orange-400 hover:text-orange-600 dark:hover:text-orange-500"
        >
          {useBackupCode ? "Use TOTP Code Instead" : "Use Backup Code Instead"}
        </Button>
      </div>
    </div>
  );
}
