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

interface ProgressDisplayProps {
  triggerAnalysis: boolean;
  onReset: () => void;
  domainId: string | null;
  taskType: ("SEO_SCRAPE" | "REVIEW_SCRAPE")[];
}

export default function ProgressDisplay({
  triggerAnalysis,
  domainId,
  taskType,
  onReset,
}: ProgressDisplayProps) {
  const [progress, setProgress] = useState<TaskProgress[]>([
    { name: "Site Finding", value: 0, status: "IN_QUEUE" },
    { name: "TLS/SSL Checks", value: 0, status: "IN_QUEUE" },
    { name: "Configuration Loading", value: 0, status: "IN_QUEUE" },
    { name: "Scraping", value: 0, status: "IN_QUEUE" },
    { name: "AI Analysis", value: 0, status: "IN_QUEUE" },
    { name: "Report Generation", value: 0, status: "IN_QUEUE" },
  ]);

  useEffect(() => {
    if (!triggerAnalysis || !domainId) return;

    const pollTasks = async () => {
      try {
        const tasks = await onGetTasksForDomain(domainId);
        const relevantTasks = tasks.filter((t) =>
          taskType.includes(t.type as any),
        );
        const seoTask = relevantTasks.find((t) => t.type === "SEO_SCRAPE");
        const reviewTask = relevantTasks.find(
          (t) => t.type === "REVIEW_SCRAPE",
        );

        const updateProgress = (task: any, indexOffset: number) => {
          if (!task) return;
          const status = task.status;
          let value = 0;
          switch (status) {
            case "IN_QUEUE":
              value = 0;
              break;
            case "PENDING":
              value = 20;
              break;
            case "PROCESSING":
              value = 60;
              break;
            case "COMPLETED":
              value = 100;
              break;
            case "FAILED":
              value = 0;
              break;
          }
          setProgress((prev) => {
            const newProgress = [...prev];
            for (let i = indexOffset; i < indexOffset + 3; i++) {
              newProgress[i].value = value;
              newProgress[i].status = status;
            }
            return newProgress;
          });
        };

        updateProgress(seoTask, 0);
        updateProgress(reviewTask, 3);

        if (
          relevantTasks.every((t) => t.status === "COMPLETED") &&
          relevantTasks.length > 0
        ) {
          toast.success("Analysis Complete! Report is ready.", {
            action: {
              label: "View Report",
              onClick: () => console.log("Navigate to report"),
            },
          });
          setTimeout(onReset, 2000);
        } else if (relevantTasks.some((t) => t.status === "FAILED")) {
          toast.error("Analysis Failed. Please try again.");
          setTimeout(onReset, 2000);
        }
      } catch (error) {
        toast.error("Failed to fetch task status");
        console.error(error);
      }
    };

    const interval = setInterval(pollTasks, 3000);
    pollTasks();
    return () => clearInterval(interval);
  }, [triggerAnalysis, domainId, taskType, onReset]);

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
          Analysis Progress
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
