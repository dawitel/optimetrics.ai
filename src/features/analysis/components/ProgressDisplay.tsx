"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { onGetTasksForDomain } from "@/actions/project";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, AlertCircle, Clock, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";

interface TaskProgress {
  name: string;
  value: number;
  status:
    | "IN_QUEUE"
    | "PENDING"
    | "PROCESSING"
    | "COMPLETED"
    | "FAILED"
    | "RETRY"
    | "CANCELED";
}

interface ProgressDisplayProps {
  triggerAnalysis: boolean;
  onReset: () => void;
  domainId: string | null;
  analysisType: "complete" | "review";
}

export default function ProgressDisplay({
  triggerAnalysis,
  domainId,
  onReset,
  analysisType,
}: ProgressDisplayProps) {
  const router = useRouter();
  const [progress, setProgress] = useState<{
    complete: TaskProgress[];
    review: TaskProgress[];
  }>({
    complete: [
      { name: "Site Finding", value: 0, status: "IN_QUEUE" },
      { name: "TLS/SSL Checks", value: 0, status: "IN_QUEUE" },
      { name: "Configuration Loading", value: 0, status: "IN_QUEUE" },
      { name: "Scraping", value: 0, status: "IN_QUEUE" },
      { name: "AI Analysis", value: 0, status: "IN_QUEUE" },
      { name: "Report Generation", value: 0, status: "IN_QUEUE" },
    ],
    review: [
      { name: "Source Identification", value: 0, status: "IN_QUEUE" },
      { name: "Review Scraping (Trustpilot)", value: 0, status: "IN_QUEUE" },
      { name: "Review Scraping (Google)", value: 0, status: "IN_QUEUE" },
      { name: "Data Normalization", value: 0, status: "IN_QUEUE" },
      { name: "AI Sentiment Analysis", value: 0, status: "IN_QUEUE" },
      { name: "Report Generation", value: 0, status: "IN_QUEUE" },
    ],
  });

  useEffect(() => {
    if (!triggerAnalysis || !domainId) {
      console.log(
        "[ProgressDisplay] Skipping poll: triggerAnalysis or domainId missing",
        {
          triggerAnalysis,
          domainId,
        },
      );
      return;
    }

    const pollTasks = async () => {
      try {
        const tasks = await onGetTasksForDomain(domainId);
        console.log("[ProgressDisplay] Fetched tasks:", tasks);

        setProgress((prev) => {
          const newProgress = { ...prev };

          if (analysisType === "complete") {
            const seoTasks = tasks.filter((t) => t.type === "SEO_SCRAPE");
            console.log("[ProgressDisplay] SEO tasks:", seoTasks);

            const stages = [
              "SITE_FINDING",
              "TLS_SSL_CHECKS",
              "CONFIGURATION_LOADING",
              "SCRAPING",
              "AI_ANALYSIS",
              "REPORT_GENERATION",
            ];

            stages.forEach((stage, index) => {
              const task = seoTasks.find((t) => t.stage === stage);
              newProgress.complete[index] = {
                name: prev.complete[index].name,
                value: getProgressValue(task?.status),
                status: task?.status || "IN_QUEUE",
              };
            });

            if (
              seoTasks.length > 0 &&
              seoTasks.every((t) => t.status === "COMPLETED")
            ) {
              toast.success("Complete Analysis Done! Report is ready.", {
                action: {
                  label: "View Report",
                  onClick: () => router.push("/reports"),
                },
              });
              setTimeout(onReset, 2000);
            } else if (seoTasks.some((t) => t.status === "FAILED")) {
              toast.error("Complete Analysis Failed. Please try again.");
              setTimeout(onReset, 2000);
            }
          } else {
            const reviewTasks = tasks.filter((t) => t.type === "REVIEW_SCRAPE");
            console.log("[ProgressDisplay] Review tasks:", reviewTasks);

            const stageMap: { [key: string]: number } = {
              SOURCE_IDENTIFICATION: 0,
              SCRAPING_TRUSTPILOT: 1,
              SCRAPING_GOOGLE: 2,
              NORMALIZATION: 3,
              AI_SENTIMENT_ANALYSIS: 4,
              REVIEW_REPORT_GENERATION: 5,
            };

            Object.entries(stageMap).forEach(([stage, index]) => {
              const task = reviewTasks.find((t) => t.stage === stage);
              newProgress.review[index] = {
                name: prev.review[index].name,
                value: getProgressValue(task?.status),
                status: task?.status || "IN_QUEUE",
              };
            });

            if (
              reviewTasks.length > 0 &&
              reviewTasks.every((t) => t.status === "COMPLETED")
            ) {
              toast.success("Review Analysis Complete! Report is ready.", {
                action: {
                  label: "View Report",
                  onClick: () => router.push("/reports"),
                },
              });
              setTimeout(onReset, 2000);
            } else if (reviewTasks.some((t) => t.status === "FAILED")) {
              toast.error("Review Analysis Failed. Please try again.");
              setTimeout(onReset, 2000);
            }
          }

          return newProgress;
        });
      } catch (error) {
        console.error("[ProgressDisplay] Failed to fetch tasks:", error);
        toast.error("Failed to fetch task status");
      }
    };

    pollTasks(); // Initial fetch
    const interval = setInterval(pollTasks, 3000);
    return () => clearInterval(interval);
  }, [triggerAnalysis, domainId, analysisType, onReset, router]);

  const getProgressValue = (status?: string) => {
    switch (status) {
      case "IN_QUEUE":
        return 0;
      case "PENDING":
        return 20;
      case "PROCESSING":
        return 60;
      case "COMPLETED":
        return 100;
      case "FAILED":
      case "CANCELED":
      case "RETRY":
        return 0;
      default:
        return 0;
    }
  };

  const getStatusIcon = (status: TaskProgress["status"]) => {
    switch (status) {
      case "IN_QUEUE":
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case "PENDING":
      case "PROCESSING":
      case "RETRY":
        return <Loader2 className="h-4 w-4 animate-spin text-blue-500" />;
      case "COMPLETED":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "FAILED":
      case "CANCELED":
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-yellow-500" />;
    }
  };

  const currentProgress =
    analysisType === "complete" ? progress.complete : progress.review;

  return (
    <Card className="bg-white dark:bg-gray-800 shadow-lg border border-gray-200 dark:border-gray-700">
      <CardHeader>
        <CardTitle className="text-xl font-semibold flex items-center gap-2 text-gray-900 dark:text-white">
          {analysisType === "complete"
            ? "Complete Analysis Progress"
            : "Review Analysis Progress"}
          {triggerAnalysis && (
            <Loader2 className="h-4 w-4 animate-spin text-blue-500" />
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {currentProgress.map((task, index) => (
          <motion.div
            key={task.name}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="space-y-2"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {task.name}
              </p>
              <Badge
                variant={task.status === "COMPLETED" ? "default" : "secondary"}
                className="flex items-center gap-1"
              >
                {getStatusIcon(task.status)}
                <span>{task.status.replace("_", " ")}</span>
              </Badge>
            </div>
            <Progress
              value={task.value}
              className="h-3 bg-gray-200 dark:bg-gray-700"
            />
          </motion.div>
        ))}
      </CardContent>
    </Card>
  );
}
