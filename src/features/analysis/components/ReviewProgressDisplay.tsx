"use client";

import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { onGetTasksForDomain } from "@/actions/project";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, AlertCircle, Clock, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

interface TaskProgress {
  name: string;
  value: number;
  status: "IN_QUEUE" | "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED";
}

interface ReviewProgressDisplayProps {
  triggerAnalysis: boolean;
  onReset: () => void;
  domainId: string | null;
  taskType: "REVIEW_SCRAPE"[];
}

export default function ReviewProgressDisplay({
  triggerAnalysis,
  domainId,
  taskType,
  onReset,
}: ReviewProgressDisplayProps) {
  const [progress, setProgress] = useState<TaskProgress[]>([
    { name: "Source Identification", value: 0, status: "IN_QUEUE" },
    { name: "Review Scraping (Trustpilot)", value: 0, status: "IN_QUEUE" },
    { name: "Review Scraping (Google)", value: 0, status: "IN_QUEUE" },
    { name: "Data Normalization", value: 0, status: "IN_QUEUE" },
    { name: "AI Sentiment Analysis", value: 0, status: "IN_QUEUE" },
    { name: "Report Generation", value: 0, status: "IN_QUEUE" },
  ]);

  useEffect(() => {
    if (!triggerAnalysis || !domainId) return;

    const pollTasks = async () => {
      try {
        const tasks = await onGetTasksForDomain(domainId);
        const reviewTasks = tasks.filter((t) =>
          taskType.includes(t.type as any),
        );

        // Map tasks to progress stages
        const updateProgress = (tasks: any[]) => {
          const newProgress = [...progress];

          // Stage 1: Source Identification
          const sourceTask = tasks.find(
            (t) => t.payload?.stage === "source_identification",
          );
          newProgress[0] = {
            ...newProgress[0],
            value: getProgressValue(sourceTask?.status),
            status: sourceTask?.status || "IN_QUEUE",
          };

          // Stage 2: Review Scraping (Trustpilot)
          const trustpilotTask = tasks.find(
            (t) =>
              t.payload?.source === "TRUSTPILOT" &&
              t.payload?.stage === "scraping",
          );
          newProgress[1] = {
            ...newProgress[1],
            value: getProgressValue(trustpilotTask?.status),
            status: trustpilotTask?.status || "IN_QUEUE",
          };

          // Stage 3: Review Scraping (Google)
          const googleTask = tasks.find(
            (t) =>
              t.payload?.source === "GOOGLE" && t.payload?.stage === "scraping",
          );
          newProgress[2] = {
            ...newProgress[2],
            value: getProgressValue(googleTask?.status),
            status: googleTask?.status || "IN_QUEUE",
          };

          // Stage 4: Data Normalization
          const normalizationTask = tasks.find(
            (t) => t.payload?.stage === "normalization",
          );
          newProgress[3] = {
            ...newProgress[3],
            value: getProgressValue(normalizationTask?.status),
            status: normalizationTask?.status || "IN_QUEUE",
          };

          // Stage 5: AI Sentiment Analysis
          const aiAnalysisTask = tasks.find(
            (t) => t.payload?.stage === "ai_analysis",
          );
          newProgress[4] = {
            ...newProgress[4],
            value: getProgressValue(aiAnalysisTask?.status),
            status: aiAnalysisTask?.status || "IN_QUEUE",
          };

          // Stage 6: Report Generation
          const reportTask = tasks.find(
            (t) => t.payload?.stage === "report_generation",
          );
          newProgress[5] = {
            ...newProgress[5],
            value: getProgressValue(reportTask?.status),
            status: reportTask?.status || "IN_QUEUE",
          };

          setProgress(newProgress);

          // Check for completion or failure
          if (
            tasks.length > 0 &&
            tasks.every((t) => t.status === "COMPLETED")
          ) {
            toast.success("Review Analysis Complete! Report is ready.", {
              action: {
                label: "View Report",
                onClick: () => console.log("Navigate to report"),
              },
            });
            setTimeout(onReset, 2000);
          } else if (tasks.some((t) => t.status === "FAILED")) {
            toast.error("Review Analysis Failed. Please try again.");
            setTimeout(onReset, 2000);
          }
        };

        updateProgress(reviewTasks);
      } catch (error) {
        toast.error("Failed to fetch task status");
        console.error(error);
      }
    };

    const interval = setInterval(pollTasks, 3000);
    pollTasks();
    return () => clearInterval(interval);
  }, [triggerAnalysis, domainId, taskType, onReset]);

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
        return <Loader2 className="h-4 w-4 animate-spin text-blue-500" />;
      case "COMPLETED":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "FAILED":
        return <AlertCircle className="h-4 w-4 text-red-500" />;
    }
  };

  return (
    <Card className="bg-white dark:bg-gray-800 shadow-lg border border-gray-200 dark:border-gray-700">
      <CardHeader>
        <CardTitle className="text-xl font-semibold flex items-center gap-2 text-gray-900 dark:text-white">
          Review Analysis Progress
          {triggerAnalysis && (
            <Loader2 className="h-4 w-4 animate-spin text-blue-500" />
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {progress.map((task, index) => (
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
