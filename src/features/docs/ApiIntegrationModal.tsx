"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Copy,
  Code,
  Home,
  Users,
  BarChart,
  Key,
  ChevronUp,
  ChevronDown,
} from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { darcula } from "react-syntax-highlighter/dist/esm/styles/prism";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";

interface ApiKey {
  id: string;
  key: string;
  name?: string;
  active: boolean;
  createdAt: Date;
  lastUsed?: Date;
}

interface ApiIntegrationModalProps {
  open: boolean;
  domains: {
    id: string;
    url: string;
    projectId: string;
    projectName: string;
  }[];
  onOpenChange: (open: boolean) => void;
  apiKeys: ApiKey[];
  defaultTab: "home" | "tracking" | "users" | "analytics" | "authentication";
}

type TabValue = "home" | "tracking" | "users" | "analytics" | "authentication";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_SERVER_URL || "https://api.optimetrics.ai/v1";

const codeSnippets = {
  javascript: (apiKey: string, domainId: string) =>
    `
<script>
  (function() {
    const apiKey = "${apiKey}";
    const domainId = "${domainId}";
    const trackerUrl = "${API_BASE_URL}/domains/track";
    const cookieName = '_opti_visitor';
    const now = new Date();

    // Check if tracking cookie exists and is from today
    function isTrackedToday() {
      const cookie = document.cookie
        .split('; ')
        .find(row => row.startsWith(cookieName + '='));

      if (!cookie) return false;

      const cookieDate = new Date(cookie.split('=')[1]);
      return cookieDate.toDateString() === now.toDateString();
    }

    // Set tracking cookie that expires in 24 hours
    function setTrackingCookie() {
      const expires = new Date(now.getTime() + 86400000); // 24 hours
      document.cookie = \`\${cookieName}=\${now.toISOString()}; expires=\${expires.toUTCString()}; path=/; SameSite=Lax\`;
    }

    if (!isTrackedToday()) {
      const deviceType = /Mobile|Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ? 'mobile' : 'desktop';

      fetch(trackerUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + apiKey
        },
        body: JSON.stringify({
          domainId: domainId,
          url: window.location.href,
          referrer: document.referrer,
          userAgent: navigator.userAgent,
          deviceType: deviceType,
          timestamp: now.toISOString()
        })
      })
      .then(response => {
        if (response.ok) setTrackingCookie();
      })
      .catch(err => console.error('Tracking error:', err));
    }
  })();
</script>
`.trim(),

  react: (apiKey: string, domainId: string) =>
    `
import { useEffect } from 'react';

export default function Tracker() {
  useEffect(() => {
    const apiKey = "${apiKey}";
    const domainId = "${domainId}";
    const trackerUrl = "${API_BASE_URL}/domains/track";
    const cookieName = '_opti_visitor';
    const now = new Date();

    function isTrackedToday() {
      const cookie = document.cookie
        .split('; ')
        .find(row => row.startsWith(cookieName + '='));

      if (!cookie) return false;

      const cookieDate = new Date(cookie.split('=')[1]);
      return cookieDate.toDateString() === now.toDateString();
    }

    function setTrackingCookie() {
      const expires = new Date(now.getTime() + 86400000);
      document.cookie = \`\${cookieName}=\${now.toISOString()}; expires=\${expires.toUTCString()}; path=/; SameSite=Lax\`;
    }

    if (!isTrackedToday()) {
      const deviceType = /Mobile|Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ? 'mobile' : 'desktop';

      fetch(trackerUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + apiKey
        },
        body: JSON.stringify({
          domainId: domainId,
          url: window.location.href,
          referrer: document.referrer,
          userAgent: navigator.userAgent,
          deviceType: deviceType,
          timestamp: now.toISOString()
        })
      })
      .then(response => {
        if (response.ok) setTrackingCookie();
      })
      .catch(err => console.error('Tracking error:', err));
    }
  }, []);

  return null;
}
`.trim(),

  python: (apiKey: string, domainId: string) =>
    `
import requests
from datetime import datetime, timedelta
from http.cookies import SimpleCookie

def track_visit():
    url = "${API_BASE_URL}/domains/track"
    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer ${apiKey}"
    }
    data = {
        "domainId": "${domainId}",
        "url": "YOUR_PAGE_URL",
        "referrer": "YOUR_REFERRER",
        "userAgent": "YOUR_USER_AGENT",
        "deviceType": "YOUR_DEVICE_TYPE",  # 'mobile' or 'desktop'
        "timestamp": datetime.utcnow().isoformat()
    }

    # In a web framework, you would:
    # 1. Check request cookies for existing tracking
    # 2. Only track if no recent cookie exists
    # 3. Set cookie in response if tracking succeeds

    # Example for Flask:
    # if '_opti_visitor' not in request.cookies:
    #     response = requests.post(url, json=data, headers=headers)
    #     if response.ok:
    #         resp = make_response("Tracked")
    #         expires = datetime.now() + timedelta(days=1)
    #         resp.set_cookie('_opti_visitor', datetime.now().isoformat(),
    #                        expires=expires, httponly=True, samesite='Lax')
    #         return resp

    # This is the standalone version:
    response = requests.post(url, json=data, headers=headers)
    return response.json()

# Call the function when needed
track_visit()
`.trim(),
};

const documentationContent = {
  tracking: [
    {
      title: "Getting Started",
      content: "To start tracking visitors, follow these steps:",
    },
    {
      title: "Step 1: Choose Integration Method",
      content:
        "Select the integration method that best fits your tech stack (JavaScript, React, or Python).",
    },
    {
      title: "Step 2: Select API Key",
      content:
        "Choose an active API key from the dropdown to include in the code snippet.",
    },
    {
      title: "Step 3: Copy the Code",
      content:
        "Click the copy button to copy the code snippet to your clipboard.",
    },
    {
      title: "Step 4: Implement in Your Project",
      content:
        "Paste the code into your website or application. For JavaScript, add it to your <head> section. For React, add the component to your app.",
    },
    {
      title: "Step 5: Verify Implementation",
      content:
        "Check your dashboard to see if visits are being recorded correctly.",
    },
  ],

  analytics: [
    {
      title: "Overview",
      content:
        "The Analytics API provides access to visitor and usage statistics.",
    },
    {
      title: "Data Aggregation",
      content:
        "Data can be aggregated by day, week, or month using query parameters.",
    },
    {
      title: "Export Options",
      content: "Export analytics data in JSON or CSV format.",
    },
  ],
};

const homeContent = {
  title: "API Documentation",
  description:
    "Welcome to the API Documentation for our platform. Use the sidebar to navigate through the available APIs and learn how to integrate them into your application.",
  sections: [
    {
      title: "Site Visitor Tracking API",
      icon: <Code className="h-5 w-5" />,
      description:
        "Track visitor activity on your website with simple code snippets.",
      tab: "tracking",
    },
    {
      title: "Analytics API",
      icon: <BarChart className="h-5 w-5" />,
      description:
        "Access detailed analytics and statistics for your application.",
      tab: "analytics",
    },
  ],
};

export function ApiIntegrationModal({
  open,
  onOpenChange,
  apiKeys,
  defaultTab,
  domains,
}: ApiIntegrationModalProps) {
  const [activeTab, setActiveTab] = useState<TabValue>(defaultTab);
  const [activeLanguage, setActiveLanguage] = useState<
    "javascript" | "react" | "python"
  >("javascript");
  const [selectedApiKeyId, setSelectedApiKeyId] = useState<string | null>(
    apiKeys.length > 0 ? apiKeys[0].id : null,
  );
  const [isCodeExpanded, setIsCodeExpanded] = useState(true);
  const [selectedDomainId, setSelectedDomainId] = useState<string | null>(
    apiKeys.length > 0 ? apiKeys[0].id : null,
  );
  const selectedApiKey = apiKeys.find((key) => key.id === selectedApiKeyId);

  const copyToClipboard = () => {
    if (!selectedApiKey) {
      toast.error("No API key selected");
      return;
    }
    navigator.clipboard
      .writeText(
        codeSnippets[activeLanguage](
          selectedApiKey.key,
          selectedDomainId || "",
        ),
      )
      .then(() => {
        toast.success("Code copied to clipboard!");
      })
      .catch(() => {
        toast.error("Failed to copy code");
      });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl w-full h-[85vh] flex p-0 overflow-hidden">
        {/* Sidebar - Fixed width and height */}
        <div className="flex flex-col w-64 h-full bg-gray-100 dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700">
          <div className="p-4 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              API Documentation
            </h2>
          </div>
          <ScrollArea className="flex-1">
            <Tabs
              value={activeTab}
              onValueChange={(value) => setActiveTab(value as TabValue)}
              orientation="vertical"
              className="w-full h-full"
            >
              <TabsList className="flex flex-col items-start space-y-1 p-2 bg-transparent h-full">
                <TabsTrigger
                  value="home"
                  className="w-full text-left px-4 py-2 rounded-md data-[state=active]:bg-gray-200 dark:data-[state=active]:bg-gray-700 justify-start cursor-pointer"
                >
                  <Home className="h-4 w-4 mr-2" />
                  Home
                </TabsTrigger>
                <TabsTrigger
                  value="tracking"
                  className="w-full text-left px-4 py-2 rounded-md data-[state=active]:bg-gray-200 dark:data-[state=active]:bg-gray-700 justify-start cursor-pointer"
                >
                  <Code className="h-4 w-4 mr-2" />
                  Site Visitor Tracking
                </TabsTrigger>

                <TabsTrigger
                  value="analytics"
                  className="w-full text-left px-4 py-2 rounded-md data-[state=active]:bg-gray-200 dark:data-[state=active]:bg-gray-700 justify-start cursor-pointer"
                >
                  <BarChart className="h-4 w-4 mr-2" />
                  Analytics API
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </ScrollArea>
        </div>

        <div className="flex-1 flex flex-col h-full overflow-y-scroll">
          <ScrollArea className="flex-1">
            <div className="p-6">
              <Tabs value={activeTab} className="w-full">
                <TabsContent value="home" className="space-y-6">
                  <div className="sticky top-0 bg-white dark:bg-gray-900 z-10 border-b border-gray-200 dark:border-gray-700 py-4">
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                      {homeContent.title}
                    </h3>
                  </div>
                  <div className="space-y-6">
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      {homeContent.description}
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {homeContent.sections.map((section, index) => (
                        <div
                          key={index}
                          className="p-4 bg-gray-100 dark:bg-gray-800 rounded-lg cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                          onClick={() => setActiveTab(section.tab as TabValue)}
                        >
                          <div className="flex items-center gap-3">
                            {section.icon}
                            <h4 className="text-lg font-medium text-gray-900 dark:text-white">
                              {section.title}
                            </h4>
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-300 mt-2">
                            {section.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </TabsContent>

                {/* Site Visitor Tracking Tab */}
                <TabsContent value="tracking" className="space-y-6">
                  <div className="sticky top-0 bg-white dark:bg-gray-900 z-10 border-b border-gray-200 dark:border-gray-700 py-4">
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                      Site Visitor Tracking API
                    </h3>
                  </div>
                  <div className="space-y-6">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-semibold">Code Snippet</h3>
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setIsCodeExpanded(!isCodeExpanded)}
                          >
                            {isCodeExpanded ? (
                              <ChevronUp className="h-4 w-4 mr-2" />
                            ) : (
                              <ChevronDown className="h-4 w-4 mr-2" />
                            )}
                            {isCodeExpanded ? "Collapse" : "Expand"}
                          </Button>
                          <div className="flex space-x-2">
                            <Button
                              variant={
                                activeLanguage === "javascript"
                                  ? "default"
                                  : "outline"
                              }
                              size="sm"
                              className={
                                activeLanguage === "javascript"
                                  ? `text-black`
                                  : ``
                              }
                              onClick={() => setActiveLanguage("javascript")}
                            >
                              JavaScript
                            </Button>
                            <Button
                              variant={
                                activeLanguage === "react"
                                  ? "default"
                                  : "outline"
                              }
                              className={
                                activeLanguage === "react" ? `text-black` : ``
                              }
                              size="sm"
                              onClick={() => setActiveLanguage("react")}
                            >
                              React
                            </Button>
                            <Button
                              variant={
                                activeLanguage === "python"
                                  ? "default"
                                  : "outline"
                              }
                              className={
                                activeLanguage === "python" ? `text-black` : ``
                              }
                              size="sm"
                              onClick={() => setActiveLanguage("python")}
                            >
                              Python
                            </Button>
                          </div>
                        </div>
                      </div>

                      <div className="mb-4">
                        <Label
                          htmlFor="api-key-select"
                          className="text-sm font-medium"
                        >
                          Select API Key
                        </Label>
                        <Select
                          value={selectedApiKeyId || ""}
                          onValueChange={setSelectedApiKeyId}
                        >
                          <SelectTrigger
                            id="api-key-select"
                            className="w-full cursor-pointer"
                          >
                            <SelectValue placeholder="Select an API key" />
                          </SelectTrigger>
                          <SelectContent>
                            {apiKeys.length > 0 ? (
                              apiKeys.map((key) => (
                                <SelectItem
                                  className="cursor-pointer"
                                  key={key.id}
                                  value={key.id}
                                >
                                  {key.name || "Unnamed Key"} (
                                  {key.key.substring(0, 8)}...
                                  {key.key.substring(key.key.length - 4)})
                                </SelectItem>
                              ))
                            ) : (
                              <SelectItem value="none" disabled>
                                No API keys available
                              </SelectItem>
                            )}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="mb-4">
                        <Label
                          htmlFor="domain-select"
                          className="text-sm font-medium"
                        >
                          Select Domain
                        </Label>
                        <Select
                          value={selectedDomainId || ""}
                          onValueChange={setSelectedDomainId}
                        >
                          <SelectTrigger
                            id="domain-select"
                            className="w-full cursor-pointer"
                          >
                            <SelectValue placeholder="Select a domain" />
                          </SelectTrigger>
                          <SelectContent>
                            {domains.length > 0 ? (
                              domains.map((domain) => (
                                <SelectItem
                                  className="cursor-pointer"
                                  key={domain.id}
                                  value={domain.id}
                                >
                                  {domain.url} ({domain.projectName})
                                </SelectItem>
                              ))
                            ) : (
                              <SelectItem value="none" disabled>
                                No domains available
                              </SelectItem>
                            )}
                          </SelectContent>
                        </Select>
                      </div>
                      {isCodeExpanded && (
                        <div className="relative">
                          <SyntaxHighlighter
                            language={activeLanguage}
                            style={darcula}
                            className="rounded-lg text-sm h-[400px] overflow-x-scroll w-[800px]"
                          >
                            {selectedApiKey
                              ? codeSnippets[activeLanguage](
                                  selectedApiKey.key,
                                  selectedDomainId || "",
                                ).trim()
                              : "// Select an API key to view the code snippet"}
                          </SyntaxHighlighter>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="absolute top-2 right-7"
                            onClick={copyToClipboard}
                            disabled={!selectedApiKey}
                          >
                            <Copy className="h-4 w-4 mr-2" />
                            Copy
                          </Button>
                        </div>
                      )}
                    </div>

                    <div className="space-y-6">
                      <h3 className="text-lg font-semibold">
                        Implementation Guide
                      </h3>
                      {documentationContent.tracking.map((item, index) => (
                        <div key={index} className="space-y-2">
                          <h4 className="font-medium text-gray-900 dark:text-white">
                            {item.title}
                          </h4>
                          <p className="text-sm text-gray-600 dark:text-gray-300">
                            {item.content}
                          </p>
                          {index < documentationContent.tracking.length - 1 && (
                            <Separator className="my-4" />
                          )}
                        </div>
                      ))}
                    </div>

                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold">API Endpoints</h3>
                      <div className="p-4 bg-gray-100 dark:bg-gray-800 rounded-lg">
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary" className="px-2 py-1">
                            POST
                          </Badge>
                          <code className="text-sm font-mono">
                            {API_BASE_URL}/track
                          </code>
                        </div>
                        <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                          Track a visitor. Requires API key in Authorization
                          header.
                        </p>
                      </div>
                    </div>
                  </div>
                </TabsContent>

                {/* Analytics API Tab */}
                <TabsContent value="analytics" className="space-y-6">
                  <div className="sticky top-0 bg-white dark:bg-gray-900 z-10 border-b border-gray-200 dark:border-gray-700 py-4">
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                      Analytics API
                    </h3>
                  </div>
                  <div className="space-y-6">
                    <div className="space-y-6">
                      <h3 className="text-lg font-semibold">Documentation</h3>
                      {documentationContent.analytics.map((item, index) => (
                        <div key={index} className="space-y-2">
                          <h4 className="font-medium text-gray-900 dark:text-white">
                            {item.title}
                          </h4>
                          <p className="text-sm text-gray-600 dark:text-gray-300">
                            {item.content}
                          </p>
                          {index <
                            documentationContent.analytics.length - 1 && (
                            <Separator className="my-4" />
                          )}
                        </div>
                      ))}
                    </div>
                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold">API Endpoints</h3>
                      <div className="p-4 bg-gray-100 dark:bg-gray-800 rounded-lg">
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary" className="px-2 py-1">
                            GET
                          </Badge>
                          <code className="text-sm font-mono">
                            {API_BASE_URL}/analytics/visitors
                          </code>
                        </div>
                        <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                          Get visitor statistics. Supports query parameters for
                          aggregation (e.g., ?period=day).
                        </p>
                      </div>
                      <div className="p-4 bg-gray-100 dark:bg-gray-800 rounded-lg">
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary" className="px-2 py-1">
                            GET
                          </Badge>
                          <code className="text-sm font-mono">
                            {API_BASE_URL}/analytics/export
                          </code>
                        </div>
                        <p
                          className="mt-2 text-sm text-gray-600

 dark:text-gray-300"
                        >
                          Export analytics data. Use ?format=json or
                          ?format=csv.
                        </p>
                      </div>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  );
}
