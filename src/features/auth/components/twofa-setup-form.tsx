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
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";
import { generateTOTPSecret, verifyTOTP, enableTwoFA } from "@/actions/auth";
import Image from "next/image";

const totpSchema = z.object({
  otp: z.string().min(6, { message: "TOTP must be 6 digits" }).max(6),
});

type TOTPFormValue = z.infer<typeof totpSchema>;

interface TwoFASetupFormProps {
  email: string;
}

export default function TwoFASetupForm({ email }: TwoFASetupFormProps) {
  const [loading, startTransition] = useTransition();
  const [qrCodeUrl, setQrCodeUrl] = useState<string | null>(null);
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [secret, setSecret] = useState<string | null>(null);
  const router = useRouter();

  const form = useForm<TOTPFormValue>({
    resolver: zodResolver(totpSchema),
    defaultValues: { otp: "" },
  });

  const handleGenerateQR = async () => {
    startTransition(async () => {
      try {
        const { qrCodeUrl, secret, backupCodes } =
          await generateTOTPSecret(email);
        setQrCodeUrl(qrCodeUrl);
        setSecret(secret);
        setBackupCodes(backupCodes);
        toast.success("Scan the QR code with your authenticator app.");
      } catch (error) {
        toast.error("Failed to generate 2FA setup. Please try again.");
      }
    });
  };

  const onSubmit = async (data: TOTPFormValue) => {
    startTransition(async () => {
      try {
        const isValid = await verifyTOTP(email, data.otp);
        if (isValid) {
          await enableTwoFA(email);
          toast.success("2FA enabled successfully!");
          router.push("/dashboard");
        } else {
          toast.error("Invalid TOTP code. Please try again.");
        }
      } catch (error) {
        toast.error("Failed to verify TOTP. Please try again.");
      }
    });
  };

  const handleSkip = () => {
    router.push("/dashboard");
  };

  const handleDownloadBackupCodes = () => {
    const text = `OptimetricsAI Backup Codes\n\n${backupCodes
      .map((code, i) => `${i + 1}. ${code}`)
      .join("\n")}\n\nKeep these codes safe!`;
    const blob = new Blob([text], { type: "text/plain" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "optimetricsai-backup-codes.txt";
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {!qrCodeUrl ? (
        <div className="space-y-4">
          <Button
            onClick={handleGenerateQR}
            disabled={loading}
            className="w-full bg-orange-500 text-white font-semibold rounded-lg shadow-md hover:bg-orange-600 dark:bg-orange-600 dark:hover:bg-orange-700"
          >
            {loading ? "Generating..." : "Enable 2FA"}
          </Button>
          <Button
            onClick={handleSkip}
            variant="outline"
            className="w-full border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            Skip for Now
          </Button>
        </div>
      ) : (
        <div className="space-y-6">
          <div>
            <p className="text-sm text-gray-700 dark:text-gray-200 mb-2">
              Step 1: Scan this QR code with your authenticator app (e.g.,
              Google Authenticator, Authy).
            </p>
            <Image
              src={qrCodeUrl}
              alt="2FA QR Code"
              className="max-w-[200px] mx-auto"
              height={100}
              width={100}
            />
            <p className="text-sm text-gray-700 dark:text-gray-200 mt-2">
              Or enter this code manually: <code>{secret}</code>
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-700 dark:text-gray-200 mb-2">
              Step 2: Save these backup codes. Each can be used once if you lose
              access to your authenticator app.
            </p>
            <ul className="grid grid-cols-2 gap-2 text-sm text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-700 p-4 rounded-md">
              {backupCodes.map((code, i) => (
                <li key={i}>{code}</li>
              ))}
            </ul>
            <Button
              onClick={handleDownloadBackupCodes}
              variant="outline"
              className="mt-2 w-full border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              Download Backup Codes
            </Button>
          </div>

          <div>
            <p className="text-sm text-gray-700 dark:text-gray-200 mb-2">
              Step 3: Enter the 6-digit code from your authenticator app to
              verify.
            </p>
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-4"
              >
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
                  {loading ? "Verifying..." : "Verify and Enable 2FA"}
                </Button>
              </form>
            </Form>
          </div>
        </div>
      )}
    </div>
  );
}
