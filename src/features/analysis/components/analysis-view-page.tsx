"use client";

import PageContainer from "@/components/layout/page-container";
import React, { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import SiteUrlForm from "./SiteUrlForm";
import ProgressDisplay from "./ProgressDisplay";
import {
  onGetProject,
  onCreateDomain,
  onCreateAnalysisTasks,
} from "@/actions/project";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export default function AnalysisViewPage() {
  const searchParams = useSearchParams();
  const projectId = searchParams.get("projectId");
  const type = searchParams.get("type") as "complete" | "review" | null;
  const [project, setProject] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [triggerAnalysis, setTriggerAnalysis] = useState(false);
  const [domainId, setDomainId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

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
            const tasks = fetchedProject.domains[0].tasks.filter((t: any) =>
              type === "complete" ? true : t.type === "REVIEW_SCRAPE",
            );
            if (tasks.length > 0) {
              setTriggerAnalysis(true);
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
  }, [projectId, type]);

  const handleUrlSubmit = async (url: string) => {
    if (!projectId || !type) {
      toast.error("Invalid project or analysis type");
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
      await onCreateAnalysisTasks({ domainId: currentDomainId, type });
      setTriggerAnalysis(true);
      toast.success("Analysis tasks started");
    } catch (error) {
      toast.error("Failed to start analysis");
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setTriggerAnalysis(false);
    toast.info("Analysis reset. You can start a new analysis.");
  };

  if (isLoading) {
    return (
      <PageContainer>
        <div className="flex items-center justify-center h-[50vh]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </PageContainer>
    );
  }

  if (!projectId) {
    return (
      <PageContainer>
        <div className="flex items-center justify-center h-[50vh]">
          <p className="text-lg text-muted-foreground">No project selected.</p>
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <div className="flex flex-1 flex-col space-y-6 bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 transition-colors duration-300 p-6 rounded-lg shadow-sm">
        <h1 className="text-3xl font-bold tracking-tight">
          {project?.name || "Loading..."}
        </h1>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <SiteUrlForm
            onSubmit={handleUrlSubmit}
            disabled={triggerAnalysis}
            isSubmitting={isSubmitting}
          />
          <ProgressDisplay
            triggerAnalysis={triggerAnalysis}
            onReset={handleReset}
            domainId={domainId}
            taskType={
              type === "complete"
                ? ["SEO_SCRAPE", "REVIEW_SCRAPE"]
                : ["REVIEW_SCRAPE"]
            }
          />
        </div>
      </div>
    </PageContainer>
  );
}
