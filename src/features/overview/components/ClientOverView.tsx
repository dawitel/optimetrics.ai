"use client";

import { Button } from "@/components/ui/button";
import { BarGraph } from "./bar-graph";
import { BarGraphSkeleton } from "./bar-graph-skeleton";
import { RecentReviews } from "./recent-reviews";
import { RecentReviewsSkeleton } from "./recent-reviews-skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import PageContainer from "@/components/layout/page-container";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CardSkeleton } from "./CardSkeleton";
import { Heart, Loader2, Star, Users } from "lucide-react";
import { onCreateProject, onGetProject } from "@/actions/project";
import { DashboardOverviewData, UserSession } from "../../../../types";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";

const projectSchema = z.object({
  name: z
    .string()
    .min(3, "Project name must be at least 3 characters long")
    .max(50, "Project name must be less than 50 characters"),
  description: z
    .string()
    .min(10, "Description must be minimum 10 characters long")
    .max(200, "Description must be maximum 200 characters long"),

  userId: z.string().min(1, "User ID is required"),
});

interface ClientOverViewProps {
  projects: DashboardOverviewData;
  session: UserSession;
  isModalOpen?: boolean;
  projectId?: string;
}

export function ClientOverView({
  projects = { data: [] },
  session,
  isModalOpen: initialModalOpen = false,
  projectId,
}: ClientOverViewProps) {
  const [selectedProject, setSelectedProject] = useState<any>(null);
  const [selectedProjectId, setSelectedProjectId] = useState<
    string | undefined
  >(projectId);
  const [isModalOpen, setIsModalOpen] = useState(initialModalOpen);
  const [projectName, setProjectName] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    async function fetchData() {
      if (!selectedProjectId || selectedProjectId === "") {
        if (projects.data.length === 0) {
          setIsModalOpen(true);
        }
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      try {
        const fetchedProject = await onGetProject(selectedProjectId);
        if (!fetchedProject) {
          setIsModalOpen(true);
        } else {
          const projectData = projects.data.find(
            (p) => p.project.id === selectedProjectId,
          );
          setSelectedProject(projectData || null);
        }
        setIsLoading(false);
      } catch (error) {
        toast.error("Failed to fetch project data");
        console.error(error);
        setIsLoading(false);
      }
    }

    if (!selectedProject || selectedProject?.project.id !== selectedProjectId) {
      fetchData();
    }
  }, [selectedProjectId, selectedProject, projects]);

  const handleCreateProject = async () => {
    setIsLoading(true);
    try {
      const validatedData = projectSchema.parse({
        name: projectName,
        description: projectDescription,
        userId: session?.user?.id as string,
      });

      const newProject = await onCreateProject({
        name: validatedData.name,
        description: validatedData.description!,
        userId: validatedData.userId,
      });
      if (newProject && newProject.id) {
        const fetchedProject = await onGetProject(newProject.id);
        setSelectedProject({ project: fetchedProject });
        setSelectedProjectId(newProject.id);
        setIsModalOpen(false);
        setProjectName("");
        setProjectDescription("");
        toast.success("Project created successfully!");
        router.push("/dashboard-overview");
      } else {
        throw new Error("Project creation failed");
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        const errorMessages = error.errors.map((err) => err.message).join(", ");
        toast.error(`Validation error: ${errorMessages}`);
      } else {
        console.error("Failed to create project:", error);
        toast.error("Failed to create project. Please try again.");
      }
    }
    setIsLoading(false);
  };

  if (isLoading) {
    return (
      <PageContainer>
        <div className="flex flex-1 flex-col space-y-2 bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 transition-colors duration-300">
          <div className="flex items-center justify-between space-y-2">
            <Skeleton className="h-8 w-[200px]" /> {/* Header */}
            <Skeleton className="h-10 w-[300px]" /> {/* Select */}
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-7 mt-10">
            <div className="col-span-4 flex flex-col gap-4">
              <BarGraphSkeleton />
              <Skeleton className="h-10 w-[150px]" /> {/* Button */}
            </div>
            <div className="col-span-3 flex flex-col gap-4">
              <RecentReviewsSkeleton />
              <Skeleton className="h-10 w-[150px]" /> {/* Button */}
            </div>
          </div>
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <div className="flex flex-1 flex-col space-y-2 bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 transition-colors duration-300">
        <div className="flex items-center justify-between space-y-2">
          <h2 className="text-2xl font-bold tracking-tight">
            Hi {session?.user?.name?.split(" ")[0] || "User"}, Welcome Back
          </h2>
          {projects.data.length > 0 && (
            <Select
              value={selectedProjectId || ""}
              onValueChange={setSelectedProjectId}
            >
              <SelectTrigger className="max-w-[300px] cursor-pointer">
                <SelectValue placeholder="Select a project" />
              </SelectTrigger>
              <SelectContent className="cursor-pointer">
                {projects.data.map((proj) => (
                  <SelectItem
                    className="cursor-pointer"
                    key={proj.project.id}
                    value={proj.project.id}
                  >
                    {proj.project.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>

        <Dialog
          open={isModalOpen}
          onOpenChange={projects.data.length > 0 ? setIsModalOpen : () => {}}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="text-center">
                Create Your First Project
              </DialogTitle>
              <DialogDescription className="text-center mt-2">
                Oops! It seems like you don’t have any projects yet. Please
                create a new project to get started.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <label htmlFor="name" className="text-right">
                  Project Name
                </label>
                <Input
                  id="name"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  className="col-span-3"
                  placeholder="Enter project name"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <label htmlFor="description" className="text-right">
                  Description
                </label>
                <Textarea
                  id="description"
                  value={projectDescription}
                  onChange={(e) => setProjectDescription(e.target.value)}
                  className="col-span-3"
                  placeholder="Enter project description (optional)"
                  maxLength={200}
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                onClick={handleCreateProject}
                disabled={isLoading}
                className="w-full flex items-center gap-2 dark:text-black"
              >
                {isLoading && <Loader2 className="h-5 w-5 animate-spin" />}
                {isLoading ? "Creating..." : "Create Your First Project"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {selectedProject && (
          <>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card className="bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 transition-colors duration-300">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Site Loading Speed
                  </CardTitle>
                  <Loader2 className="h-4 w-4" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {selectedProject.projectOverview.siteLoadSpeed.amount.toFixed(
                      2,
                    )}{" "}
                    ms
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {selectedProject.projectOverview.siteLoadSpeed.percentage >
                    0
                      ? "+"
                      : ""}
                    {selectedProject.projectOverview.siteLoadSpeed.percentage.toFixed(
                      1,
                    )}
                    % from last month
                  </p>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 transition-colors duration-300">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Site Engagement Score
                  </CardTitle>
                  <Users className="h-4 w-4" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {selectedProject.projectOverview.siteEngagementScore.amount}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {selectedProject.projectOverview.siteEngagementScore
                      .percentage > 0
                      ? "+"
                      : ""}
                    {selectedProject.projectOverview.siteEngagementScore.percentage.toFixed(
                      1,
                    )}
                    % from last month
                  </p>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 transition-colors duration-300">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Aggregated Review Score
                  </CardTitle>
                  <Star className="h-4 w-4" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {selectedProject.projectOverview.aggregatedReviewScore.amount.toFixed(
                      1,
                    )}{" "}
                    ⭐
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {selectedProject.projectOverview.aggregatedReviewScore
                      .percentage > 0
                      ? "+"
                      : ""}
                    {selectedProject.projectOverview.aggregatedReviewScore.percentage.toFixed(
                      1,
                    )}
                    % from last month
                  </p>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 transition-colors duration-300">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    SEO Performance Score
                  </CardTitle>
                  <Heart className="h-4 w-4" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {selectedProject.projectOverview.seoPerformance.amount}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {selectedProject.projectOverview.seoPerformance.percentage >
                    0
                      ? "+"
                      : ""}
                    {selectedProject.projectOverview.seoPerformance.percentage.toFixed(
                      1,
                    )}{" "}
                    since last hour
                  </p>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-7 mt-10">
              <div className="col-span-1 md:col-span-1 lg:col-span-3 flex flex-col gap-4">
                <BarGraph data={selectedProject.chartData || null} />
                <Button className="w-fit dark:text-black">
                  <Link
                    href={`/dashboard/analysis?projectId=${selectedProject.project.id}&type=complete`}
                  >
                    Run Analysis
                  </Link>
                </Button>
              </div>
              <div className="col-span-1 md:col-span-1 lg:col-span-4 flex flex-col gap-4">
                <RecentReviews reviews={selectedProject.reviews || null} />
                <Button className="w-fit dark:text-black">
                  <Link
                    href={`/dashboard/analysis?projectId=${selectedProject.project.id}&type=review`}
                  >
                    Aggregate Reviews
                  </Link>
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </PageContainer>
  );
}
