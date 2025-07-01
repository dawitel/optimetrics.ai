"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Check,
  Clock,
  Crown,
  Mail,
  MapPin,
  Shield,
  Key,
  MoonIcon,
  SunIcon,
  Bell,
  BellOff,
  Loader2,
  Code,
} from "lucide-react";
import { useEffect, useState } from "react";
import { UserProfile } from "types";
import TwoFAModal from "./two-fa-modal";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TooltipProvider,
} from "@/components/ui/tooltip";
import { useTheme } from "next-themes";
import {
  generateApiKey,
  revokeApiKey,
  toggleApiKeyStatus as toggleApiKeyStatusAction,
} from "@/actions/api-keys";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { updateUserProfile } from "@/actions/profile";
import { ApiIntegrationModal } from "@/features/docs/ApiIntegrationModal";
import clsx from "clsx";
import { getUserSubscription } from "@/actions";
import { UpgradePlanButton } from "@/features/payment/components/upgrade-plan-button";
import { pricingCards } from "@/constants/landing-page";
import { onGetDomains } from "@/actions/project";

interface ProfileCardProps {
  user: UserProfile;
}

interface UpdateParams {
  notificationsOff?: boolean;
  emailnotificationsOff?: boolean;
  pushnotificationsOff?: boolean;
}

export function ModeToggle() {
  const { setTheme, theme } = useTheme();

  return (
    <TooltipProvider disableHoverableContent>
      <Tooltip delayDuration={100}>
        <TooltipTrigger asChild>
          <Button
            className="h-8 w-8 rounded-full bg-background"
            variant="outline"
            size="icon"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            <SunIcon className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <MoonIcon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="sr-only">Switch Theme</span>
          </Button>
        </TooltipTrigger>
        <TooltipContent side="bottom">Switch Theme</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

type Domains = {
  id: string;
  url: string;
  projectId: string;
  projectName: string;
  visitorsCount: number;
  lastVisitorAt: Date | null;
  createdAt: Date | null;
  updatedAt: Date | null;
};

export default function ProfileCard({ user }: ProfileCardProps) {
  const { theme } = useTheme();
  const [is2FAModalOpen, setIs2FAModalOpen] = useState(false);
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [mode, setMode] = useState<"enable" | "disable">("enable");
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(false);
  const [apiKeys, setApiKeys] = useState(user.ApiKey || []);
  const [isGeneratingKey, setIsGeneratingKey] = useState(false);
  const [apiKeyName, setApiKeyName] = useState("");
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState(false);
  const [isIntegrationModalOpen, setIsIntegrationModalOpen] = useState(false);
  const [currentPlanId, setCurrentPlanId] = useState<string | null>(null);
  const [domains, setDomains] = useState<Domains[]>([]);

  useEffect(() => {
    setNotificationsEnabled(!user.notificationsOff);
    setEmailNotifications(!user.emailnotificationsOff);
    setPushNotifications(!user.pushnotificationsOff);
  }, [user]);

  useEffect(() => {
    setMode(user.twoFactorEnabled ? "disable" : "enable");
    async function fetchSubscription() {
      const subscription = await getUserSubscription();
      if (subscription.success) {
        setCurrentPlanId(subscription.data?.planId as string);
      }
    }
    async function fetchDomains() {
      try {
        const domains = await onGetDomains(user.id);
        console.log(domains);
        if (domains) {
          setDomains(domains);
        }
      } catch (error) {
        console.error("Error fetching domains:", error);
        toast.error("Failed to load domains");
      }
    }
    fetchSubscription();
    fetchDomains();
  }, [user.twoFactorEnabled, user.id]);

  const planName = user.Subscription?.plan?.name || "No Plan";
  const planStatus = user.Subscription?.status || "N/A";
  const planPrice = user.Subscription?.price
    ? `$${user.Subscription.price.amount.toFixed(2)}/${user.Subscription.price.interval?.toLowerCase() || "month"}`
    : "";
  const isUltimatePlan = planName.toLowerCase().includes("ultimate");
  let crownColor = "";
  if (planName.toLowerCase().includes("standard")) {
    crownColor = "text-gray-400 dark:text-black";
  } else {
    crownColor = "text-yellow-500";
  }

  const handleGenerateApiKey = async () => {
    if (!apiKeyName.trim()) {
      toast.error("Please enter a name for the API key");
      return;
    }

    setIsGeneratingKey(true);
    try {
      const result = await generateApiKey(apiKeyName.trim());
      if (result.success && result.data) {
        setApiKeys([...apiKeys, result.data]);
        toast.success("API key generated successfully");
        setApiKeyName("");
      } else {
        throw new Error(result.error || "Failed to generate API key");
      }
    } catch (error) {
      console.error("Error generating API key:", error);
      toast.error("Failed to generate API key");
    } finally {
      setIsGeneratingKey(false);
      setIsApiKeyModalOpen(false);
    }
  };

  const toggleApiKeyStatus = async (keyId: string) => {
    try {
      await toggleApiKeyStatusAction(keyId);
      setApiKeys(
        apiKeys.map((key) =>
          key.id === keyId ? { ...key, active: !key.active } : key,
        ),
      );
      toast.success(
        `API key ${apiKeys.find((k) => k.id === keyId)?.active ? "deactivated" : "activated"}`,
      );
    } catch (error) {
      console.error("Error updating API key status:", error);
      toast.error("Failed to update API key status");
    }
  };

  const handleRevokeApiKey = async (keyId: string) => {
    try {
      await revokeApiKey(keyId);
      setApiKeys(apiKeys.filter((key) => key.id !== keyId));
      toast.success("API key revoked successfully");
    } catch (error) {
      console.error("Error revoking API key:", error);
      toast.error("Failed to revoke API key");
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard
      .writeText(text)
      .then(() => {
        toast.success("API key copied to clipboard");
      })
      .catch(() => {
        toast.error("Failed to copy API key");
      });
  };

  const handleNotificationChange = async (type: string, value: boolean) => {
    try {
      let updateData: UpdateParams = {};

      switch (type) {
        case "notifications":
          updateData.notificationsOff = !value;
          setNotificationsEnabled(value);
          if (!value) {
            updateData.emailnotificationsOff = true;
            updateData.pushnotificationsOff = true;
            setEmailNotifications(false);
            setPushNotifications(false);
          }
          break;
        case "email":
          updateData.emailnotificationsOff = !value;
          setEmailNotifications(value);
          break;
        case "push":
          updateData.pushnotificationsOff = !value;
          setPushNotifications(value);
          break;
      }

      await updateUserProfile(user.id, updateData);
      toast.success("Preferences updated successfully");
    } catch (error) {
      console.error("Error updating preferences:", error);
      toast.error("Failed to update preferences");
      switch (type) {
        case "notifications":
          setNotificationsEnabled(!value);
          break;
        case "email":
          setEmailNotifications(!value);
          break;
        case "push":
          setPushNotifications(!value);
          break;
      }
    }
  };

  return (
    <>
      <Card
        className="w-full max-w-2xl bg-white/90 dark:bg-gray-800/90 border border-gray-300 dark:border-gray-600 overflow-hidden shadow-lg transition-all duration-300 hover:shadow-xl"
        role="region"
        aria-label="User Profile"
      >
        <CardHeader className="relative p-0">
          <div className="h-32 bg-gradient-to-r from-gray-200/50 to-gray-300/50 dark:from-gray-700/50 dark:to-gray-800/50"></div>
          <div className="absolute -bottom-12 left-6">
            <Avatar className="h-24 w-24 border-4 border-white dark:border-gray-800 shadow-md">
              <AvatarImage src={user.image || ""} alt={user.name || "User"} />
              <AvatarFallback className="text-4xl font-bold bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200">
                {user.name?.charAt(0) || "U"}
              </AvatarFallback>
            </Avatar>
          </div>
        </CardHeader>
        <CardContent className="pt-16 px-6 pb-8">
          <Tabs defaultValue="profile" className="w-full">
            <TabsList className="grid w-full grid-cols-3 dark:from-gray-700/50 dark:to-gray-800/50">
              <TabsTrigger
                value="profile"
                className="cursor-pointer dark:from-gray-700/50 dark:to-gray-800/50"
              >
                Profile
              </TabsTrigger>
              <TabsTrigger
                value="preferences"
                className="cursor-pointer dark:from-gray-700/50 dark:to-gray-800/50"
              >
                Preferences
              </TabsTrigger>
              <TabsTrigger
                value="api-keys"
                className="cursor-pointer dark:from-gray-700/50 dark:to-gray-800/50"
              >
                API Keys
                {!isUltimatePlan && (
                  <Badge variant="outline" className="ml-2">
                    <Crown className="h-3 w-3 text-yellow-500" />
                  </Badge>
                )}
              </TabsTrigger>
            </TabsList>

            {/* Profile Tab */}
            <TabsContent value="profile" className="min-h-[400px]">
              <div className="space-y-2">
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">
                  {user.name || "Unknown User"}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {user.email || "No email provided"}
                </p>
              </div>
              <div className="flex items-center gap-3 mt-4 flex-wrap">
                <Badge
                  variant="outline"
                  className={`flex items-center gap-1 border-gray-300 dark:border-gray-600 ${
                    user.emailVerified
                      ? "text-green-600 dark:text-green-400"
                      : "text-red-600 dark:text-red-400"
                  }`}
                >
                  <Check className="h-3 w-3" />
                  {user.emailVerified ? "Verified" : "Not Verified"}
                </Badge>
                <Badge
                  variant="outline"
                  className="flex items-center gap-1 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300"
                >
                  <Clock className="h-3 w-3" />
                  Member since{" "}
                  {new Date(user.createdAt || "").getFullYear() || "N/A"}
                </Badge>
                <Badge
                  variant="outline"
                  className={`flex items-center gap-1 border-gray-300 dark:border-gray-600 ${
                    user.twoFactorEnabled
                      ? "text-green-600 dark:text-green-400"
                      : "text-orange-600 dark:text-orange-400"
                  }`}
                >
                  <Shield className="h-3 w-3" />
                  2FA {user.twoFactorEnabled ? "Enabled" : "Disabled"}
                </Badge>
              </div>
              <Separator className="my-6 bg-gray-200 dark:bg-gray-700" />
              <div className="space-y-4">
                <div className="flex items-start gap-3 transition-colors duration-200 hover:text-gray-900 dark:hover:text-white">
                  <MapPin className="h-5 w-5 text-gray-500 dark:text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Location
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {user.profile?.city?.name && user.profile?.country?.name
                        ? `${user.profile.city.name}, ${user.profile.country.name}`
                        : "Gondar, Ethiopia"}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 transition-colors duration-200 hover:text-gray-900 dark:hover:text-white">
                  <Mail className="h-5 w-5 text-gray-500 dark:text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Email
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {user.email || "No email provided"}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 transition-colors duration-200 hover:text-gray-900 dark:hover:text-white">
                  <Shield className="h-5 w-5 text-gray-500 dark:text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Account Security
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      2FA {user.twoFactorEnabled ? "Enabled" : "Disabled"}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 transition-colors duration-200 hover:text-gray-900 dark:hover:text-white">
                  <Crown className={`h-5 w-5 ${crownColor} mt-0.5`} />
                  <div>
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Subscription Plan
                    </p>
                    <p className="text-sm text-gray-500 dark:text-yellow-300">
                      {planName} {planPrice && `(${planPrice})`}{" "}
                      {planStatus !== "N/A" && `(${planStatus})`}
                    </p>
                  </div>
                </div>
              </div>
              <div className="mt-6 flex gap-4">
                <Button
                  onClick={() => {
                    setIsLoading(true);
                    setIs2FAModalOpen(true);
                    setTimeout(() => setIsLoading(false), 300);
                  }}
                  disabled={isLoading}
                  className="flex-1 bg-orange-500 text-white dark:text-black hover:bg-orange-600 dark:bg-orange-600 dark:hover:bg-orange-700 transition-colors duration-200"
                  aria-label="Manage Two-Factor Authentication"
                >
                  {isLoading ? "Opening..." : "Manage 2FA"}
                </Button>
                <Button
                  onClick={() => setIsUpgradeModalOpen(true)}
                  className="flex-1 bg-gradient-to-r from-yellow-400 dark:text-black to-orange-500 text-white hover:from-yellow-500 hover:to-orange-600 transition-colors duration-200"
                  aria-label="Upgrade Subscription Plan"
                >
                  <Crown className={`h-4 w-4 mr-2 `} />
                  Upgrade Plan
                </Button>
              </div>
            </TabsContent>

            {/* Preferences Tab */}
            <TabsContent value="preferences" className="min-h-[400px]">
              <div className="space-y-6">
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Preferences
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Customize your account settings and preferences
                </p>
                <Separator className="my-4 bg-gray-200 dark:bg-gray-700" />

                {/* Theme Selection */}
                <div className="space-y-4">
                  <h4 className="text-lg font-medium text-gray-800 dark:text-gray-200">
                    Appearance
                  </h4>
                  <div className="flex items-center justify-between p-4 rounded-lg bg-gray-100 dark:bg-gray-700">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-full bg-gray-200 dark:bg-gray-600">
                        {theme === "dark" ? (
                          <MoonIcon className="h-5 w-5" />
                        ) : (
                          <SunIcon className="h-5 w-5" />
                        )}
                      </div>
                      <div>
                        <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          Theme
                        </Label>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Current: {theme === "dark" ? "Dark" : "Light"} mode
                        </p>
                      </div>
                    </div>
                    <ModeToggle />
                  </div>
                </div>

                {/* Notifications */}
                <div className="space-y-4">
                  <h4 className="text-lg font-medium text-gray-800 dark:text-gray-200">
                    Notifications
                  </h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-4 rounded-lg bg-gray-100 dark:bg-gray-700">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-full bg-gray-200 dark:bg-gray-600">
                          {notificationsEnabled ? (
                            <Bell className="h-5 w-5 text-green-500" />
                          ) : (
                            <BellOff className="h-5 w-5 text-gray-500" />
                          )}
                        </div>
                        <div>
                          <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                            Enable Notifications
                          </Label>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            Receive system notifications
                          </p>
                        </div>
                      </div>
                      <Switch
                        checked={notificationsEnabled}
                        onCheckedChange={(value) =>
                          handleNotificationChange("notifications", value)
                        }
                        className="data-[state=checked]:bg-green-500"
                      />
                    </div>

                    <div className="flex items-center justify-between p-4 rounded-lg bg-gray-100 dark:bg-gray-700">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-full bg-gray-200 dark:bg-gray-600">
                          <Mail className="h-5 w-5 text-blue-500" />
                        </div>
                        <div>
                          <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                            Email Notifications
                          </Label>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            Receive email alerts
                          </p>
                        </div>
                      </div>
                      <Switch
                        checked={emailNotifications}
                        onCheckedChange={(value) =>
                          handleNotificationChange("email", value)
                        }
                        disabled={!notificationsEnabled}
                        className="data-[state=checked]:bg-blue-500"
                      />
                    </div>

                    <div className="flex items-center justify-between p-4 rounded-lg bg-gray-100 dark:bg-gray-700">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-full bg-gray-200 dark:bg-gray-600">
                          <Bell className="h-5 w-5 text-purple-500" />
                        </div>
                        <div>
                          <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                            Push Notifications
                          </Label>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            Receive browser notifications
                          </p>
                        </div>
                      </div>
                      <Switch
                        checked={pushNotifications}
                        onCheckedChange={(value) =>
                          handleNotificationChange("push", value)
                        }
                        disabled={!notificationsEnabled}
                        className="data-[state=checked]:bg-purple-500"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>

            {/* API Keys Tab */}
            <TabsContent value="api-keys" className="min-h-[400px]">
              <div className="space-y-6">
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                  API Keys
                </h3>
                {isUltimatePlan ? (
                  <div className="space-y-4">
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Manage your API keys for accessing our services.
                    </p>
                    <div className="flex justify-end gap-2">
                      <Button
                        onClick={() => setIsApiKeyModalOpen(true)}
                        disabled={isGeneratingKey}
                        className="flex items-center gap-2 text-black"
                      >
                        {isGeneratingKey ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Generating...
                          </>
                        ) : (
                          <>
                            <Key className="h-4 w-4" />
                            Generate New Key
                          </>
                        )}
                      </Button>
                      <Button
                        onClick={() => setIsIntegrationModalOpen(true)}
                        variant="outline"
                        className="flex items-center gap-2"
                        disabled={apiKeys.length === 0}
                      >
                        <Code className="h-4 w-4" />
                        API Documentation
                      </Button>
                    </div>
                    {apiKeys.length > 0 ? (
                      <div className="space-y-3">
                        {apiKeys.map((key) => (
                          <div
                            key={key.id}
                            className="flex flex-col p-4 bg-gray-100 dark:bg-gray-700 rounded-md"
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <Key className="h-5 w-5 text-gray-500 dark:text-gray-400" />
                                <div>
                                  <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
                                    {key.name || "Unnamed Key"}
                                  </p>
                                  <div className="flex items-center gap-2">
                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                      {key.key.substring(0, 8)}...
                                      {key.key.substring(key.key.length - 4)}
                                    </p>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="h-6 w-6 p-1 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                                      onClick={() => copyToClipboard(key.key)}
                                      aria-label="Copy API key"
                                    >
                                      <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        width="16"
                                        height="16"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                      >
                                        <rect
                                          x="9"
                                          y="9"
                                          width="13"
                                          height="13"
                                          rx="2"
                                          ry="2"
                                        ></rect>
                                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                                      </svg>
                                    </Button>
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-3">
                                <div className="flex items-center gap-2">
                                  <Switch
                                    checked={key.active}
                                    onCheckedChange={() =>
                                      toggleApiKeyStatus(key.id)
                                    }
                                    className="data-[state=checked]:bg-green-500"
                                  />
                                  <span className="text-xs text-gray-500 dark:text-gray-400">
                                    {key.active ? "Active" : "Inactive"}
                                  </span>
                                </div>
                                <Button
                                  onClick={() => handleRevokeApiKey(key.id)}
                                  variant="ghost"
                                  size="sm"
                                  className="text-red-500 hover:text-red-600 dark:hover:text-red-400"
                                >
                                  Revoke
                                </Button>
                              </div>
                            </div>
                            <div className="mt-2 flex justify-between text-xs text-gray-500 dark:text-gray-400">
                              <span>
                                Created:{" "}
                                {new Date(key.createdAt).toLocaleDateString(
                                  "en-US",
                                  {
                                    month: "short",
                                    day: "numeric",
                                    year: "numeric",
                                  },
                                )}
                              </span>
                              {key.lastUsed && (
                                <span>
                                  Last used:{" "}
                                  {new Date(key.lastUsed).toLocaleDateString(
                                    "en-US",
                                    {
                                      month: "short",
                                      day: "numeric",
                                      year: "numeric",
                                    },
                                  )}
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-12 text-center">
                        <Key className="h-12 w-12 text-gray-400 mb-4" />
                        <p className="text-gray-600 dark:text-gray-400 mb-4">
                          You don't have any API keys yet.
                        </p>
                        <Button
                          onClick={() => setIsApiKeyModalOpen(true)}
                          disabled={isGeneratingKey}
                          className="flex items-center gap-2 text-black"
                        >
                          {isGeneratingKey ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" />
                              Generating...
                            </>
                          ) : (
                            <>
                              <Key className="h-4 w-4" />
                              Generate Your First Key
                            </>
                          )}
                        </Button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <Crown className="h-12 w-12 text-yellow-500 mb-4" />
                    <Badge
                      variant="outline"
                      className="gap-1 border-gray-300 dark:border-gray-600 text-yellow-500 dark:text-yellow-400 mb-4"
                    >
                      <Crown className="h-4 w-4" />
                      Ultimate Plan Required
                    </Badge>
                    <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md">
                      Upgrade to the Ultimate plan to access API keys and unlock
                      advanced features for integrating with our platform.
                    </p>
                    <Button
                      onClick={() => setIsUpgradeModalOpen(true)}
                      className="flex-1 bg-gradient-to-r from-yellow-400 dark:text-black to-orange-500 text-white hover:from-yellow-500 hover:to-orange-600 transition-colors duration-200"
                      aria-label="Upgrade Subscription Plan"
                    >
                      <Crown className={`h-4 w-4 mr-2 `} />
                      Upgrade Plan
                    </Button>
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
          <TwoFAModal
            isOpen={is2FAModalOpen}
            onClose={() => setIs2FAModalOpen(false)}
            mode={mode}
          />
        </CardContent>
      </Card>

      <Dialog open={isApiKeyModalOpen} onOpenChange={setIsApiKeyModalOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Generate New API Key</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">
                Key Name
              </Label>
              <Input
                id="name"
                value={apiKeyName}
                onChange={(e) => setApiKeyName(e.target.value)}
                placeholder="Enter a name for this key"
                className="col-span-3"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              type="submit"
              onClick={handleGenerateApiKey}
              disabled={isGeneratingKey || !apiKeyName.trim()}
              className="text-black w-full"
            >
              {isGeneratingKey ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Generating...
                </>
              ) : (
                "Generate Key"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isUpgradeModalOpen} onOpenChange={setIsUpgradeModalOpen}>
        <DialogContent className="max-w-5xl w-full p-6 bg-white/90 dark:bg-gray-800/90 border border-gray-300 dark:border-gray-600 rounded-lg shadow-2xl">
          <DialogHeader className="relative">
            <DialogTitle className="text-2xl font-bold text-gray-900 dark:text-white text-center">
              Upgrade Your Plan from {planName}
            </DialogTitle>
          </DialogHeader>
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
            {pricingCards.map((card) => (
              <Card
                key={card.title}
                className={clsx(
                  "flex flex-col justify-between bg-white dark:bg-gray-900 shadow-md hover:shadow-xl transition-shadow duration-300",
                  {
                    "border-orange-500 border-2 shadow-lg dark:border-orange-400":
                      card.planId === currentPlanId,
                  },
                )}
                role="region"
                aria-label={`${card.title} Pricing Plan`}
              >
                <CardHeader>
                  <h3 className="text-xl font-semibold text-orange-600 dark:text-orange-400">
                    {card.title}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    {card.description}
                  </p>
                </CardHeader>
                <CardContent>
                  <span className="text-3xl font-bold text-gray-800 dark:text-gray-100">
                    {card.price}
                  </span>
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    {" "}
                    / month
                  </span>
                </CardContent>
                <CardContent className="flex-1">
                  <ul className="space-y-2">
                    {card.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-center gap-2 text-gray-700 dark:text-gray-200 text-sm"
                      >
                        <Check className="h-4 w-4 text-orange-500 dark:text-orange-400" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </CardContent>
                <CardContent>
                  <UpgradePlanButton
                    planId={card.planId}
                    priceId={card.priceId}
                    amount={card.amount}
                    userId={user.id}
                    email={user.email}
                    firstName={
                      user.profile?.firstName ||
                      user.name?.split(" ")[0] ||
                      "User"
                    }
                    lastName={
                      user.profile?.lastName || user.name?.split(" ")[1] || ""
                    }
                    currentPlanId={currentPlanId}
                  />
                </CardContent>
              </Card>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      <ApiIntegrationModal
        open={isIntegrationModalOpen}
        onOpenChange={setIsIntegrationModalOpen}
        apiKeys={apiKeys}
        defaultTab="tracking"
        domains={domains}
      />
    </>
  );
}
