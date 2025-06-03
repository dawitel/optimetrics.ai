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
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";
import Cookies from "js-cookie";
import QRCode from "qrcode";

const totpSchema = z.object({
  otp: z
    .string()
    .length(6, { message: "TOTP must be exactly 6 digits" })
    .regex(/^\d{6}$/, { message: "TOTP must contain only digits" }),
});

type TOTPFormValue = { otp: string };

export default function TwoFASetupForm() {
  const [loading, startTransition] = useTransition();
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string | null>(null);
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [password, setPassword] = useState<string>("");
  const router = useRouter();

  useEffect(() => {
    const tempPassword = Cookies.get("tempPassword");
    if (!tempPassword) {
      toast.error("No password found. Please sign in again.");
      router.push("/auth/sign-in");
      return;
    }
    setPassword(tempPassword);
  }, [router]);

  const form = useForm<TOTPFormValue>({
    resolver: zodResolver(totpSchema),
    defaultValues: { otp: "" },
  });

  const generateQRCode = async (totpURI: string) => {
    try {
      const dataUrl = await QRCode.toDataURL(totpURI, {
        width: 300,
        margin: 2,
        color: {
          dark: "#000000",
          light: "#ffffff",
        },
      });
      return dataUrl;
    } catch (err) {
      console.error("Failed to generate QR code", err);
      toast.error("Failed to generate QR code");
      return null;
    }
  };

  const handleGenerateQR = async () => {
    startTransition(async () => {
      try {
        const { data, error } = await authClient.twoFactor.enable({
          password,
          issuer: "OptimetricsAI",
        });
        if (error) {
          toast.error(error.message);
          return;
        }
        if (!data?.totpURI) {
          toast.error("Failed to generate TOTP URI");
          return;
        }

        const qrCodeUrl = await generateQRCode(data.totpURI);
        if (!qrCodeUrl) return;

        setQrCodeDataUrl(qrCodeUrl);
        setBackupCodes(data.backupCodes || []);
        toast.success("Scan the QR code with your authenticator app.");
      } catch (error) {
        toast.error("Failed to generate 2FA setup. Please try again.");
      }
    });
  };

  const onSubmit = async (data: TOTPFormValue) => {
    startTransition(async () => {
      try {
        const { data: verifyData, error } =
          await authClient.twoFactor.verifyTotp({
            code: data.otp.trim(),
            trustDevice: true,
          });
        if (error) {
          toast.error(error.message);
          return;
        }
        if (verifyData) {
          Cookies.remove("tempPassword", { path: "/" });
          toast.success("2FA enabled successfully!");
          router.push("/dashboard");
        }
      } catch (error) {
        toast.error("Failed to verify TOTP. Please try again.");
      }
    });
  };

  const handleSkip = () => {
    Cookies.remove("tempPassword", { path: "/" });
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
    <div className="mt-6 space-y-6">
      {!qrCodeDataUrl ? (
        <div className="space-y-4">
          <Button
            onClick={handleGenerateQR}
            disabled={loading || !password}
            className="w-full h-12 text-sm sm:text-base rounded-lg bg-orange-500 font-semibold text-white shadow-md hover:bg-orange-600 dark:bg-orange-600 dark:hover:bg-orange-700 transition-colors duration-200"
          >
            {loading ? "Generating..." : "Enable 2FA"}
          </Button>
          <Button
            onClick={handleSkip}
            variant="outline"
            className="w-full h-12 text-sm sm:text-base rounded-lg border-gray-300 text-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700 transition-colors duration-200"
          >
            Skip for Now
          </Button>
          {!password && (
            <p className="text-sm text-red-500 dark:text-red-400">
              Password not found. Please sign in again.
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-8">
          <div className="space-y-3">
            <p className="text-sm text-gray-700 dark:text-gray-200 leading-relaxed">
              <span className="font-semibold">Step 1:</span> Scan this QR code
              with your authenticator app (e.g., Google Authenticator, Authy).
            </p>
            <div className="flex justify-center p-4 bg-gray-100 dark:bg-gray-700 rounded-lg">
              {qrCodeDataUrl && (
                <Image
                  src={qrCodeDataUrl}
                  alt="2FA QR Code"
                  className="h-auto w-full max-w-[200px] sm:max-w-[250px] md:max-w-[300px]"
                  height={300}
                  width={300}
                  priority
                />
              )}
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-sm text-gray-700 dark:text-gray-200 leading-relaxed">
              <span className="font-semibold">Step 2:</span> Save these backup
              codes. Each can be used once if you lose access to your
              authenticator app.
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 rounded-lg bg-gray-100 dark:bg-gray-700 p-4 text-sm text-gray-700 dark:text-gray-200">
              {backupCodes.map((code, i) => (
                <li
                  key={i}
                  className="flex items-center gap-2 font-mono text-xs sm:text-sm"
                >
                  <span className="text-orange-500 dark:text-orange-400">
                    {i + 1}.
                  </span>
                  {code}
                </li>
              ))}
            </ul>
            <Button
              onClick={handleDownloadBackupCodes}
              variant="outline"
              className="w-full h-12 text-sm sm:text-base rounded-lg border-gray-300 text-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700 transition-colors duration-200"
            >
              Download Backup Codes
            </Button>
          </div>

          <div className="space-y-3">
            <p className="text-sm text-gray-700 dark:text-gray-200 leading-relaxed">
              <span className="font-semibold">Step 3:</span> Enter the 6-digit
              code from your authenticator app to verify.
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
                      <FormLabel className="text-sm font-medium text-gray-700 dark:text-gray-200">
                        TOTP Code
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="text"
                          placeholder="Enter 6-digit TOTP"
                          disabled={loading}
                          className="h-12 text-sm sm:text-base rounded-lg border-gray-300 bg-white text-gray-900 focus:border-orange-500 focus:ring-2 focus:ring-orange-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 transition-all duration-200"
                          maxLength={6}
                          inputMode="numeric"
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
