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
import QRCode from "qrcode";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";

const totpSchema = z.object({
  otp: z
    .string()
    .length(6, { message: "TOTP must be exactly 6 digits" })
    .regex(/^\d{6}$/, { message: "TOTP must contain only digits" }),
});

const disable2FASchema = z.object({
  password: z.string().min(1, { message: "Password is required" }),
});

type TOTPFormValue = { otp: string };
type Disable2FAFormValue = { password: string };

interface TwoFAModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: "enable" | "disable";
}

export default function TwoFAModal({ isOpen, onClose, mode }: TwoFAModalProps) {
  const [step, setStep] = useState<"setup" | "scan" | "verify" | "disable">(
    "setup",
  );
  const [loading, startTransition] = useTransition();
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string | null>(null);
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [password, setPassword] = useState<string>("");
  const router = useRouter();

  const totpForm = useForm<TOTPFormValue>({
    resolver: zodResolver(totpSchema),
    defaultValues: { otp: "" },
  });

  const disable2FAForm = useForm<Disable2FAFormValue>({
    resolver: zodResolver(disable2FASchema),
    defaultValues: { password: "" },
  });

  useEffect(() => {
    if (isOpen) {
      setStep(mode === "disable" ? "disable" : "setup");
      setPassword("");
      totpForm.reset();
      disable2FAForm.reset();
    }
  }, [isOpen, mode, totpForm, disable2FAForm]);

  const generateQRCode = async (totpURI: string) => {
    try {
      const dataUrl = await QRCode.toDataURL(totpURI, {
        width: 200,
        margin: 2,
        color: { dark: "#000000", light: "#ffffff" },
      });
      return dataUrl;
    } catch (err) {
      console.error("Failed to generate QR code", err);
      toast.error("Failed to generate QR code");
      return null;
    }
  };

  const handleGenerateQR = async () => {
    if (!password) {
      toast.error("Please enter your password");
      return;
    }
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
          toast.error("Failed to generate TOTP");
          return;
        }

        const qrCodeUrl = await generateQRCode(data.totpURI);
        if (!qrCodeUrl) return;

        setQrCodeDataUrl(qrCodeUrl);
        setBackupCodes(data.backupCodes || []);
        setStep("scan");
        toast.success("Scan the QR code with your authenticator app.");
      } catch (error) {
        toast.error("Failed to generate 2FA setup. Please try again.");
      }
    });
  };

  const onTotpSubmit = async (data: TOTPFormValue) => {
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
          toast.success("2FA enabled successfully!");
          setStep("verify");
          router.refresh();
          onClose();
        }
      } catch (error) {
        toast.error("Failed to verify TOTP. Please try again.");
      }
    });
  };

  const onDisable2FASubmit = async (data: Disable2FAFormValue) => {
    startTransition(async () => {
      try {
        const { error } = await authClient.twoFactor.disable({
          password: data.password,
        });
        if (error) {
          toast.error(error.message);
          return;
        }
        toast.success("2FA disabled successfully!");
        router.refresh();
        onClose();
      } catch (error) {
        toast.error("Failed to disable 2FA. Please try again.");
      }
    });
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
    toast.success("Backup codes downloaded!");
  };

  const handleSkip = () => {
    onClose();
    router.refresh();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-white/90 dark:bg-gray-800/90 border border-gray-300 dark:border-gray-600">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-gray-900 dark:text-white">
            Manage Two-Factor Authentication
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-6">
          {/* Step Indicator (hidden for disable mode) */}
          {step !== "disable" && (
            <>
              <div className="flex justify-between items-center">
                {["Setup 2FA", "Scan QR Code", "Verify & Backup"].map(
                  (label, i) => (
                    <div
                      key={i}
                      className={`flex items-center gap-2 text-sm ${
                        step ===
                        (i === 0 ? "setup" : i === 1 ? "scan" : "verify")
                          ? "text-orange-500 dark:text-orange-400 font-semibold"
                          : "text-gray-500 dark:text-gray-400"
                      }`}
                    >
                      <span
                        className={`h-6 w-6 flex items-center justify-center rounded-full border ${
                          step ===
                          (i === 0 ? "setup" : i === 1 ? "scan" : "verify")
                            ? "border-orange-500 bg-orange-500 text-white"
                            : "border-gray-300 dark:border-gray-600"
                        }`}
                      >
                        {i + 1}
                      </span>
                      {label}
                    </div>
                  ),
                )}
              </div>
              <Separator className="bg-gray-200 dark:bg-gray-700" />
            </>
          )}

          {/* Disable 2FA */}
          {step === "disable" && (
            <div className="space-y-4">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Enter your password to disable two-factor authentication.
              </p>
              <Form {...disable2FAForm}>
                <form
                  onSubmit={disable2FAForm.handleSubmit(onDisable2FASubmit)}
                  className="space-y-4"
                >
                  <FormField
                    control={disable2FAForm.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm text-gray-700 dark:text-gray-200">
                          Password
                        </FormLabel>
                        <FormControl>
                          <Input
                            type="password"
                            placeholder="Enter your password"
                            disabled={loading}
                            className="border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                            {...field}
                            onChange={(e) => {
                              field.onChange(e);
                              setPassword(e.target.value);
                            }}
                          />
                        </FormControl>
                        <FormMessage className="text-xs text-red-500 dark:text-red-400" />
                      </FormItem>
                    )}
                  />
                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-orange-500 text-white hover:bg-orange-600 dark:bg-orange-600 dark:hover:bg-orange-700 transition-colors duration-200"
                  >
                    {loading ? "Disabling..." : "Disable 2FA"}
                  </Button>
                </form>
              </Form>
              <Button
                onClick={onClose}
                variant="ghost"
                className="w-full text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
              >
                Cancel
              </Button>
            </div>
          )}

          {/* Section 1: Setup 2FA */}
          {step === "setup" && (
            <div className="space-y-4">
              <p className="text-sm text-center text-gray-600 dark:text-gray-400">
                Enhance your account security by enabling two-factor
                authentication (2FA).
              </p>
              <Form {...disable2FAForm}>
                <form
                  onSubmit={disable2FAForm.handleSubmit(() =>
                    handleGenerateQR(),
                  )}
                  className="space-y-4"
                >
                  <FormField
                    control={disable2FAForm.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm text-gray-700 dark:text-gray-200">
                          Password
                        </FormLabel>
                        <FormControl>
                          <Input
                            type="password"
                            placeholder="Enter your password"
                            disabled={loading}
                            className="border-gray-300 mt-2 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                            {...field}
                            onChange={(e) => {
                              field.onChange(e);
                              setPassword(e.target.value);
                            }}
                          />
                        </FormControl>
                        <FormMessage className="text-xs text-red-500 dark:text-red-400" />
                      </FormItem>
                    )}
                  />
                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full mt-3 bg-orange-500 text-white hover:bg-orange-600 dark:bg-orange-600 dark:hover:bg-orange-700 transition-colors duration-200"
                  >
                    {loading ? "Generating..." : "Enable 2FA"}
                  </Button>
                </form>
              </Form>
              <Button
                onClick={handleSkip}
                variant="ghost"
                className="w-full text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
              >
                Skip for Now
              </Button>
            </div>
          )}

          {/* Section 2: Scan QR Code */}
          {step === "scan" && (
            <div className="space-y-4">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Scan this QR code with your authenticator app (e.g., Google
                Authenticator, Authy).
              </p>
              <div className="flex justify-center p-4 bg-gray-100 dark:bg-gray-700 rounded-lg">
                {qrCodeDataUrl && (
                  <Image
                    src={qrCodeDataUrl}
                    alt="2FA QR Code"
                    className="h-auto w-full max-w-[200px]"
                    height={200}
                    width={200}
                    priority
                  />
                )}
              </div>
              <Button
                onClick={() => setStep("verify")}
                className="w-full bg-orange-500 text-white dark:text-black hover:bg-orange-600 dark:bg-orange-600 dark:hover:bg-orange-700 transition-colors duration-200"
              >
                Next: Verify & Backup
              </Button>
            </div>
          )}

          {/* Section 3: Download Backup Codes & Verify */}
          {step === "verify" && (
            <div className="space-y-6">
              <div className="space-y-3">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Save these backup codes. Each can be used once if you lose
                  access to your authenticator app.
                </p>
                <ul className="grid grid-cols-2 gap-2 p-4 bg-gray-100 dark:bg-gray-700 rounded-lg text-sm text-gray-700 dark:text-gray-200">
                  {backupCodes.map((code, i) => (
                    <li
                      key={i}
                      className="flex items-center gap-2 font-mono text-xs"
                    >
                      <span className="text-orange-500 dark:text-orange-400">
                        {i + 1}.
                      </span>{" "}
                      {code}
                    </li>
                  ))}
                </ul>
                <Button
                  onClick={handleDownloadBackupCodes}
                  variant="outline"
                  className="w-full border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  Download Backup Codes
                </Button>
              </div>
              <div className="space-y-3">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Enter the 6-digit code from your authenticator app to verify.
                </p>
                <Form {...totpForm}>
                  <form
                    onSubmit={totpForm.handleSubmit(onTotpSubmit)}
                    className="space-y-4"
                  >
                    <FormField
                      control={totpForm.control}
                      name="otp"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm text-gray-700 dark:text-gray-200">
                            TOTP Code
                          </FormLabel>
                          <FormControl>
                            <Input
                              type="text"
                              placeholder="Enter 6-digit TOTP"
                              disabled={loading}
                              className="border-gray-300 mt-2 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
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
                      className="w-full bg-orange-500 mt-3 text-white hover:bg-orange-600 dark:bg-orange-600 dark:hover:bg-orange-700 transition-colors duration-200"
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
      </DialogContent>
    </Dialog>
  );
}
