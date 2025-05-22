// src/features/analysis/components/ProgressDisplay.tsx
"use client";

import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";

interface TaskProgress {
  name: string;
  value: number;
}

interface ProgressDisplayProps {
  triggerAnalysis: boolean;
  onReset: () => void; // Add reset callback
}

export default function ProgressDisplay({
  triggerAnalysis,
  onReset,
}: ProgressDisplayProps) {
  const [progress, setProgress] = useState<TaskProgress[]>([
    { name: "Site Finding", value: 0 },
    { name: "TLS/SSL Checks", value: 0 },
    { name: "Configuration Loading", value: 0 },
    { name: "Scraping", value: 0 },
    { name: "AI Analysis", value: 0 },
    { name: "Report Generation", value: 0 },
  ]);

  useEffect(() => {
    if (!triggerAnalysis) return;

    const intervals = progress.map((task, index) => {
      return setInterval(
        () => {
          setProgress((prev) => {
            const newProgress = [...prev];
            if (newProgress[index].value < 100) {
              newProgress[index].value = Math.min(
                newProgress[index].value + 10,
                100,
              );
            }
            return newProgress;
          });
        },
        500 * (index + 1),
      );
    });

    return () => intervals.forEach(clearInterval);
  }, [triggerAnalysis, progress]);

  useEffect(() => {
    if (triggerAnalysis && progress.every((task) => task.value === 100)) {
      toast.success(
        "Analysis Complete, All tasks have finished. Report is ready!",
      );
      setTimeout(onReset, 2000); // Reset after showing toast
    }
  }, [progress, triggerAnalysis, toast, onReset]);

  return (
    <Card className="bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 transition-colors duration-300 w-full max-w-md">
      <CardHeader>
        <CardTitle className="text-sm font-medium">Analysis Progress</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {progress.map((task) => (
          <div key={task.name} className="space-y-1">
            <p className="text-sm">{task.name}</p>
            <Progress value={task.value} className="w-full" />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
