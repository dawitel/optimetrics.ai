"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Loader2,
  Clock,
  CheckCircle,
  AlertCircle,
  Globe,
  Plus,
} from "lucide-react";
import Link from "next/link";
import PageContainer from "@/components/layout/page-container";
import { Project, Task, UserSession } from "types";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { z } from "zod";
import { useState } from "react";
import { onCreateProject } from "@/actions/project";
import { useRouter } from "next/navigation";

const projectSchema = z.object({
  name: z
    .string()
    .min(3, "Project name must be at least 3 characters long")
    .max(50, "Project name must be less than 50 characters"),
  description: z
    .string()
    .min(10, "Description must be at least 10 characters long")
    .max(200, "Description must be less than 200 characters")
    .optional(),
  userId: z.string().min(1, "User ID is required"),
});

interface AnalysisClientProps {
  projects: Project[];
  user: UserSession;
}

export default function AnalysisClient({
  projects,
  user,
}: AnalysisClientProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [projectName, setProjectName] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const getProjectStatus = (project: Project) => {
    if (project.domains.length === 0)
      return { status: "No Domain", color: "secondary" };
    const tasks = project.domains[0].tasks;
    if (tasks.some((t: Task) => t.status === "FAILED"))
      return { status: "Failed", color: "destructive" };
    if (tasks.every((t: Task) => t.status === "COMPLETED"))
      return { status: "Complete", color: "default" };
    if (
      tasks.some(
        (t: Task) => t.status === "PROCESSING" || t.status === "PENDING",
      )
    )
      return { status: "Analyzing", color: "primary" };
    return { status: "In Queue", color: "secondary" };
  };

  const getProgress = (project: Project) => {
    if (project.domains.length === 0) return 0;
    const tasks = project.domains[0].tasks;
    const totalTasks = tasks.length;
    if (totalTasks === 0) return 0;
    const completedTasks = tasks.filter(
      (t: Task) => t.status === "COMPLETED",
    ).length;
    return (completedTasks / totalTasks) * 100;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Analyzing":
        return <Loader2 className="h-4 w-4 animate-spin text-blue-500" />;
      case "Complete":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "Failed":
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-yellow-500" />;
    }
  };

  const handleCreateProject = async () => {
    setIsLoading(true);
    try {
      const validatedData = projectSchema.parse({
        name: projectName,
        description: projectDescription,
        userId: user?.user?.id,
      });

      const newProject = await onCreateProject({
        name: validatedData.name,
        description: validatedData.description!,
        userId: validatedData.userId,
      });

      if (newProject && newProject.id) {
        setIsModalOpen(false);
        setProjectName("");
        setProjectDescription("");
        toast.success("Project created successfully!");
        router.push(`/dashboard/analysis/${newProject.id}`);
      } else {
        throw new Error("Project creation failed");
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        const errorMessages = error.errors.map((err) => err.message).join(", ");
        toast.error(`${errorMessages}`);
      } else {
        console.error("Failed to create project:", error);
        toast.error("Failed to create project. Please try again.");
      }
    }
    setIsLoading(false);
  };

  return (
    <PageContainer>
      <div className="flex flex-1 flex-col space-y-8 bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 transition-colors duration-300 p-8 rounded-lg shadow-sm">
        <div className="flex justify-between items-center">
          <h1 className="text-4xl font-bold tracking-tight text-gray-900 dark:text-white">
            Your Projects
          </h1>
          <Button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 dark:text-black"
          >
            <Plus className="h-4 w-4" />
            Create New Project
          </Button>
        </div>

        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="text-center">
                Create New Project
              </DialogTitle>
              <DialogDescription className="text-center mt-2">
                Create a new project to start analyzing your website’s
                performance and reviews.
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
                disabled={isLoading || !user?.user?.id}
                className="w-full flex items-center gap-2 dark:text-black"
              >
                {isLoading && <Loader2 className="h-5 w-5 animate-spin" />}
                {isLoading ? "Creating..." : "Create Project"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {projects.length === 0 ? (
          <div className="flex items-center justify-center h-[50vh]">
            <p className="text-lg text-gray-600 dark:text-gray-400">
              No projects found. Create a project to start analysis.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <AnimatePresence>
              {projects.map((project, index) => {
                const { status, color } = getProjectStatus(project);
                const progress = getProgress(project);
                return (
                  <motion.div
                    key={project.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ delay: index * 0.1 }}
                    className="w-full max-w-xl"
                  >
                    <Link href={`/dashboard/analysis/${project.id}`}>
                      <Card className="bg-white/90 dark:bg-gray-800/90 border border-gray-300 dark:border-gray-600 hover:shadow-2xl transition-shadow duration-300 shadow-lg cursor-pointer">
                        <CardHeader className="bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-6">
                          <div className="flex justify-between items-center">
                            <CardTitle className="text-xl font-semibold text-gray-900 dark:text-white truncate">
                              {project.name}
                            </CardTitle>
                            <Badge
                              variant={color as any}
                              className="flex items-center gap-1"
                            >
                              {getStatusIcon(status)}
                              <span className="ml-1">{status}</span>
                            </Badge>
                          </div>
                        </CardHeader>
                        <CardContent className="bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-6 space-y-6">
                          <p className="text-sm text-gray-700 dark:text-gray-300 line-clamp-3">
                            {project.description || "No description provided"}
                          </p>
                          {project.domains.length > 0 && (
                            <div className="flex items-center gap-2">
                              <Globe className="h-4 w-4 text-blue-500" />
                              <p className="text-sm text-gray-700 dark:text-gray-300 truncate">
                                {project.domains[0].url}
                              </p>
                            </div>
                          )}
                          <div>
                            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                              Tasks:{" "}
                              {project.domains.length > 0
                                ? project.domains[0].tasks.length
                                : 0}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                              Progress
                            </p>
                            <Progress
                              value={progress}
                              className="h-3 bg-gray-200 dark:bg-gray-700"
                            />
                          </div>
                          <p className="text-xs text-gray-600 dark:text-gray-400">
                            Created:{" "}
                            {new Date(project.createdAt).toLocaleDateString(
                              "en-US",
                              {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              },
                            )}
                          </p>
                        </CardContent>
                      </Card>
                    </Link>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </PageContainer>
  );
}
