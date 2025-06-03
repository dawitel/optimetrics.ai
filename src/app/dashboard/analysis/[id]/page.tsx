"use client";

import PageContainer from "@/components/layout/page-container";
import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  onGetProject,
  onCreateDomain,
  onCreateAnalysisTasks,
} from "@/actions/project";
import { toast } from "sonner";
import { Loader2, Info, CheckCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import SiteUrlForm from "@/features/analysis/components/SiteUrlForm";
import ProgressDisplay from "@/features/analysis/components/ProgressDisplay";
import ReviewProgressDisplay from "@/features/analysis/components/ReviewProgressDisplay";
import { Skeleton } from "@/components/ui/skeleton";
import { motion, AnimatePresence } from "framer-motion";

export default function AnalysisViewPage() {
  const params = useParams();
  const projectId = params.id as string;
  const [project, setProject] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [triggerAnalysis, setTriggerAnalysis] = useState(false);
  const [domainId, setDomainId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [analysisType, setAnalysisType] = useState<"complete" | "review">(
    "complete",
  );
  const router = useRouter();
  const [analytics, setAnalytics] = useState<{
    completedTasks: number;
    totalTasks: number;
    lastUpdated?: Date;
  } | null>(null);

  useEffect(() => {
    async function fetchProject() {
      if (!projectId) {
        toast.error("Project does not exist");
        setIsLoading(false);
        return;
      }
      try {
        const fetchedProject = await onGetProject(projectId);
        if (!fetchedProject) {
          toast.error("Project not found");
        } else {
          setProject(fetchedProject);
          if (fetchedProject.domains.length > 0) {
            setDomainId(fetchedProject.domains[0].id);
            const tasks = fetchedProject.domains[0].tasks;
            if (tasks.length > 0) {
              setTriggerAnalysis(true);
              const completedTasks = tasks.filter(
                (t: any) => t.status === "COMPLETED",
              ).length;
              setAnalytics({
                completedTasks,
                totalTasks: tasks.length,
                lastUpdated: tasks[0].updatedAt,
              });
            }
          }
        }
      } catch (error) {
        toast.error("Failed to fetch project");
        console.error(error);
      }
      setIsLoading(false);
    }
    fetchProject();
  }, [projectId]);

  const handleUrlSubmit = async (url: string) => {
    if (!projectId) {
      toast.error("Invalid project");
      return;
    }
    setIsSubmitting(true);
    try {
      let currentDomainId = domainId;
      if (!currentDomainId) {
        const domain = await onCreateDomain({ url, projectId });
        currentDomainId = domain.id;
        setDomainId(domain.id);
        toast.success("Domain added successfully");
      }
      await onCreateAnalysisTasks({
        domainId: currentDomainId,
        type: analysisType,
      });
      router.refresh();
      setTriggerAnalysis(true);
      toast.success("Analysis started");
    } catch (error) {
      toast.error("Failed to start analysis");
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setTriggerAnalysis(false);
    toast.info("Analysis completed or reset.");
  };

  if (isLoading) {
    return <SkeletonLoader />;
  }

  if (!projectId) {
    return (
      <PageContainer>
        <div className="flex items-center justify-center h-[500px]">
          <p className="text-lg text-muted-foreground">No project selected.</p>
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <div className="flex flex-1 flex-col space-y-6 bg-gray-50 dark:bg-gray-900 transition-colors duration-300 p-10 rounded-lg">
        <div className="flex justify-between items-center">
          <h1 className="text-4xl font-bold tracking-tight text-gray-900 dark:text-white">
            {project?.name || "Loading..."}
          </h1>
          <Badge
            variant={project?.domains.length > 0 ? "default" : "secondary"}
            className="text-sm px-4 py-1"
          >
            {project?.domains.length > 0 ? "Domain Added" : "No Domain"}
          </Badge>
        </div>
        <p className="text-md text-gray-600 dark:text-gray-400 max-w-2xl">
          {project?.description || "No description provided"}
        </p>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card className="bg-white dark:bg-gray-800 shadow-lg border border-gray-200 dark:border-gray-700">
              <CardHeader>
                <CardTitle className="text-xl font-semibold flex items-center gap-2 text-gray-900 dark:text-white">
                  Domain & Analysis
                  {triggerAnalysis && (
                    <Loader2 className="h-4 w-4 animate-spin text-blue-500" />
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {project?.domains.length > 0 ? (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <Info className="h-5 w-5 text-blue-500" />
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Domain:{" "}
                        <span className="font-bold">
                          {project.domains[0].url}
                        </span>
                      </p>
                    </div>
                    <motion.div
                      className="flex items-center gap-4"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <Button
                        variant={
                          analysisType === "complete" ? "default" : "outline"
                        }
                        onClick={() => setAnalysisType("complete")}
                        className={`flex-1 ${analysisType === "complete" ? "dark:text-black" : ""}`}
                      >
                        Complete Analysis
                      </Button>
                      <Button
                        variant={
                          analysisType === "review" ? "default" : "outline"
                        }
                        onClick={() => setAnalysisType("review")}
                        className={`flex-1 ${analysisType === "review" ? "dark:text-black" : ""}`}
                      >
                        Review Analysis
                      </Button>
                    </motion.div>
                    <AnimatePresence mode="wait">
                      {analysisType === "complete" ? (
                        <motion.div
                          key="complete"
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 20 }}
                          transition={{ duration: 0.3 }}
                        >
                          <ProgressDisplay
                            triggerAnalysis={triggerAnalysis}
                            onReset={handleReset}
                            domainId={domainId}
                            taskType={["SEO_SCRAPE", "REVIEW_SCRAPE"]}
                          />
                        </motion.div>
                      ) : (
                        <motion.div
                          key="review"
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          transition={{ duration: 0.3 }}
                        >
                          <ReviewProgressDisplay
                            triggerAnalysis={triggerAnalysis}
                            onReset={handleReset}
                            domainId={domainId}
                            taskType={["REVIEW_SCRAPE"]}
                          />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ) : (
                  <SiteUrlForm
                    onSubmit={handleUrlSubmit}
                    disabled={triggerAnalysis || isSubmitting}
                    isSubmitting={isSubmitting}
                  />
                )}
              </CardContent>
            </Card>
          </div>
          <div className="space-y-6">
            <Card className="bg-white dark:bg-gray-800 shadow-lg border border-gray-200 dark:border-gray-700">
              <CardHeader>
                <CardTitle className="text-xl font-semibold text-gray-900 dark:text-white">
                  Analytics Overview
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {analytics ? (
                  <>
                    <div>
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Task Completion
                      </p>
                      <Progress
                        value={
                          (analytics.completedTasks / analytics.totalTasks) *
                          100
                        }
                        className="h-3 mt-2"
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        {analytics.completedTasks} of {analytics.totalTasks}{" "}
                        tasks completed
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Last Updated
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {analytics.lastUpdated
                          ? new Date(analytics.lastUpdated).toLocaleString(
                              "en-US",
                              {
                                month: "short",
                                day: "numeric",
                                hour: "numeric",
                                minute: "2-digit",
                              },
                            )
                          : "N/A"}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Status
                      </p>
                      <Badge
                        variant={
                          analytics.completedTasks === analytics.totalTasks
                            ? "default"
                            : "secondary"
                        }
                        className="mt-1"
                      >
                        {analytics.completedTasks === analytics.totalTasks ? (
                          <CheckCircle className="h-4 w-4 mr-1 text-green-500" />
                        ) : (
                          <Loader2 className="h-4 w-4 mr-1 animate-spin text-blue-500" />
                        )}
                        {analytics.completedTasks === analytics.totalTasks
                          ? "Complete"
                          : "In Progress"}
                      </Badge>
                    </div>
                  </>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No analysis data available
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </PageContainer>
  );
}

function SkeletonLoader() {
  return (
    <PageContainer>
      <div className="flex flex-1 flex-col space-y-6 bg-gray-50 dark:bg-gray-900 transition-colors duration-300 p-10 rounded-lg">
        <div className="flex justify-between items-center">
          <Skeleton className="h-10 w-[300px] bg-gray-200 dark:bg-gray-700" />
          <Skeleton className="h-6 w-55px bg-gray-200 dark:bg-gray-800" />
        </div>
        <Skeleton className="h-5 w-4full-width0px bg-gray-200 dark:bg-gray-700" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card className="bg-white dark:bg-gray-800 shadow-lg border border-gray-200 dark:border-gray-700">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Skeleton className="h-6 w-1150px bg-gray-200 dark:bg-gray-700" />
                  <Skeleton className="h-4 w-4 bg-gray-200 dark:bg-gray-700 rounded-full" />
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Skeleton className="h-5 w-5 bg-gray-200 dark:bg-gray-700 rounded-full" />
                    <Skeleton className="h-4 w-1200px bg-gray-200 dark:bg-gray-700" />
                  </div>
                  <div className="flex items-center gap-4">
                    <Skeleton className="h-10 w-full bg-gray-200 dark:bg-gray-700" />
                    <Skeleton className="h-10 w-full bg-gray-200 dark:bg-gray-700" />
                  </div>
                </div>
                <div className="space-y-4">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.1 }}
                    >
                      <div className="flex items-center justify-between">
                        <Skeleton className="h-4 w-1120px bg-gray-200 dark:bg-gray-700" />
                        <Skeleton className="h-4 w-180px bg-gray-200 dark:bg-gray-700" />
                      </div>
                      <Skeleton className="h-3 w-full bg-gray-200 dark:bg-gray-700 mt-2" />
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
          <div className="space-y-6">
            <Card className="bg-white dark:bg-gray-800 shadow-lg border border-gray-200 dark:border-gray-700">
              <CardHeader>
                <Skeleton className="h-6 w-1150px bg-gray-200 dark:bg-gray-700" />
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Skeleton className="h-4 w-1100px bg-gray-200 dark:bg-gray-700" />
                  <Skeleton className="h-3 w-full bg-gray-200 dark:bg-gray-700 mt-2" />
                  <Skeleton className="h-3 w-1150px bg-gray-200 dark:bg-gray-700 mt-1" />
                </div>
                <div>
                  <Skeleton className="h-4 w-1100px bg-gray-200 dark:bg-gray-700" />
                  <Skeleton className="h-4 w-1120px bg-gray-200 dark:bg-gray-700 mt-1" />
                </div>
                <div>
                  <Skeleton className="h-4 w-180px bg-gray-200 dark:bg-gray-700" />
                  <Skeleton className="h-4 w-1100px bg-gray-200 dark:bg-gray-700 mt-1" />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </PageContainer>
  );
}
