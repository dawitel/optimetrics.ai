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
  Search,
  Check,
  Archive,
  ArchiveRestore,
} from "lucide-react";
import Link from "next/link";
import PageContainer from "@/components/layout/page-container";
import { Project, Task, ProjectStatus, UserProfile } from "types";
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
import { useState, useMemo, useEffect } from "react";
import {
  onCreateProject,
  onArchiveProject,
  onUnarchiveProject,
} from "@/actions/project";
import { getUserSubscription } from "@/actions";
import { useRouter } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { format } from "date-fns";
import { pricingCards } from "@/constants/landing-page";
import clsx from "clsx";
import { UpgradePlanButton } from "@/features/payment/components/upgrade-plan-button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ContactSupportModal } from "@/components/contact-support-modal";
import { submitSupportRequest } from "@/actions/contact-support";

const projectSchema = z.object({
  name: z
    .string()
    .min(2, "Project name must be at least 2 characters long")
    .max(50, "Project name must be less than 50 characters"),
  description: z.string().optional(),
  userId: z.string().min(1, "User ID is required"),
});

interface AnalysisClientProps {
  projects: Project[];
  user: UserProfile;
  isSeoScrapingEnabled: boolean;
}

export default function AnalysisClient({
  projects,
  user,
  isSeoScrapingEnabled,
}: AnalysisClientProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [projectName, setProjectName] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState({ active: 1, archived: 1 });
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | "all">(
    "all",
  );
  const [currentPlanId, setCurrentPlanId] = useState<string | null>(null);
  const [dateFilter, setDateFilter] = useState<{
    startDate: Date | null;
    endDate: Date | null;
  }>({ startDate: null, endDate: null });
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
  const projectsPerPage = 6;
  const router = useRouter();

  useEffect(() => {
    async function fetchSubscription() {
      const subscription = await getUserSubscription();
      if (subscription.success) {
        setCurrentPlanId(subscription.data?.planId as string);
      }
    }
    fetchSubscription();
  }, []);

  const getProjectStatus = (
    project: Project,
  ): { status: ProjectStatus; color: string } => {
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

  const getStatusIcon = (status: ProjectStatus) => {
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

  const filteredProjects = useMemo(() => {
    return {
      active: projects.filter(
        (project) =>
          !project.isArchived &&
          (project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (project.description &&
              project.description
                .toLowerCase()
                .includes(searchQuery.toLowerCase()))) &&
          (statusFilter === "all" ||
            getProjectStatus(project).status === statusFilter) &&
          (!dateFilter.startDate ||
            !dateFilter.endDate ||
            (new Date(project.createdAt) >= dateFilter.startDate &&
              new Date(project.createdAt) <= dateFilter.endDate)),
      ),
      archived: projects.filter(
        (project) =>
          project.isArchived &&
          (project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (project.description &&
              project.description
                .toLowerCase()
                .includes(searchQuery.toLowerCase()))) &&
          (statusFilter === "all" ||
            getProjectStatus(project).status === statusFilter) &&
          (!dateFilter.startDate ||
            !dateFilter.endDate ||
            (new Date(project.createdAt) >= dateFilter.startDate &&
              new Date(project.createdAt) <= dateFilter.endDate)),
      ),
    };
  }, [projects, searchQuery, statusFilter, dateFilter]);

  const totalPages = {
    active: Math.ceil(filteredProjects.active.length / projectsPerPage),
    archived: Math.ceil(filteredProjects.archived.length / projectsPerPage),
  };

  const paginatedProjects = {
    active: filteredProjects.active.slice(
      (currentPage.active - 1) * projectsPerPage,
      currentPage.active * projectsPerPage,
    ),
    archived: filteredProjects.archived.slice(
      (currentPage.archived - 1) * projectsPerPage,
      currentPage.archived * projectsPerPage,
    ),
  };

  const planName = user.Subscription?.plan.name || "Standard";
  const isFreePlan = planName.toLowerCase() === "standard";
  const isPlusPlan = planName.toLowerCase() === "plus";
  const isUltimatePlan = planName.toLowerCase() === "ultimate";
  const maxProjects = isFreePlan ? 1 : isPlusPlan ? 10 : Infinity;
  const canCreateProject =
    filteredProjects.active.length < maxProjects || isUltimatePlan;
  const projectsLeft = maxProjects - filteredProjects.active.length;
  const quotaText = isUltimatePlan
    ? "Unlimited projects"
    : `${Math.max(0, projectsLeft)} of ${maxProjects} projects remaining`;

  const handleCreateProjectClick = () => {
    if (canCreateProject) {
      setIsModalOpen(true);
    } else {
      setIsUpgradeModalOpen(true);
    }
  };

  const handleCreateProject = async () => {
    setIsLoading(true);
    try {
      const validatedData = projectSchema.parse({
        name: projectName,
        description: projectDescription,
        userId: user?.id,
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
        router.push(`/dashboard/analysis`);
        toast.success("Project created successfully!");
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

  const handleArchiveProject = async (projectId: string) => {
    try {
      await onArchiveProject(projectId);
      toast.success("Project archived successfully!");
      router.refresh();
    } catch (error) {
      console.error("Failed to archive project:", error);
      toast.error("Failed to archive project. Please try again.");
    }
  };

  const handleUnarchiveProject = async (projectId: string) => {
    try {
      await onUnarchiveProject(projectId);
      toast.success("Project unarchived successfully!");
      router.refresh();
    } catch (error) {
      console.error("Failed to unarchive project:", error);
      toast.error("Failed to unarchive project. Please try again.");
    }
  };

  const renderProjects = (projectsList: Project[], isArchived: boolean) => (
    <>
      {projectsList.length === 0 ? (
        <div className="flex items-center justify-center h-[50vh]">
          <p className="text-lg text-gray-600 dark:text-gray-400">
            No {isArchived ? "archived" : "active"} projects found.{" "}
            {isArchived ? "Unarchive a project or " : "Create a project or "}
            adjust filters.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <AnimatePresence>
              {projectsList.map((project, index) => {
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
                      <Card className="bg-white/90 dark:bg-gray-800/90 border border-gray-300 dark:border-gray-600 hover:shadow-2xl transition-shadow duration-300 shadow-lg">
                        <CardHeader className="bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-6">
                          <div className="flex justify-between items-center">
                            <CardTitle className="text-xl font-semibold text-gray-900 dark:text-white truncate hover:underline">
                              {project.name}
                            </CardTitle>
                            <div className="flex items-center gap-2">
                              <Badge
                                variant={color as any}
                                className="flex items-center gap-1"
                              >
                                {getStatusIcon(status)}
                                <span className="ml-1">{status}</span>
                              </Badge>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                  isArchived
                                    ? handleUnarchiveProject(project.id)
                                    : handleArchiveProject(project.id)
                                }
                                title={
                                  isArchived
                                    ? "Unarchive Project"
                                    : "Archive Project"
                                }
                              >
                                {isArchived ? (
                                  <ArchiveRestore className="h-4 w-4" />
                                ) : (
                                  <Archive className="h-4 w-4" />
                                )}
                              </Button>
                            </div>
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
          <div className="flex justify-between items-center mt-6">
            <Button
              variant="outline"
              disabled={currentPage[isArchived ? "archived" : "active"] === 1}
              onClick={() =>
                setCurrentPage((prev) => ({
                  ...prev,
                  [isArchived ? "archived" : "active"]:
                    prev[isArchived ? "archived" : "active"] - 1,
                }))
              }
            >
              Previous
            </Button>
            <span className="text-sm text-gray-600 dark:text-gray-400">
              Page {currentPage[isArchived ? "archived" : "active"]} of{" "}
              {totalPages[isArchived ? "archived" : "active"]}
            </span>
            <Button
              variant="outline"
              disabled={
                currentPage[isArchived ? "archived" : "active"] ===
                totalPages[isArchived ? "archived" : "active"]
              }
              onClick={() =>
                setCurrentPage((prev) => ({
                  ...prev,
                  [isArchived ? "archived" : "active"]:
                    prev[isArchived ? "archived" : "active"] + 1,
                }))
              }
            >
              Next
            </Button>
          </div>
        </>
      )}
    </>
  );

  return (
    <PageContainer>
      <div className="flex flex-1 flex-col bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 transition-colors duration-300 p-8 rounded-lg shadow-sm">
        <div className="sticky top-0 z-10 bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 pt-5 pb-4 -mt-8 -mx-8 px-8 border-b border-gray-200 dark:border-gray-700">
          <div className="flex justify-between items-center flex-wrap gap-4 mb-4">
            <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
              Your Projects
            </h1>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {quotaText}
              </span>
              <Button
                onClick={handleCreateProjectClick}
                className="flex items-center gap-2 dark:text-black"
                disabled={!isSeoScrapingEnabled}
              >
                <Plus className="h-4 w-4" />
                Create New Project
              </Button>
            </div>
          </div>

          <Tabs defaultValue="active" className="w-full relative">
            <TabsList className="mb-4">
              <TabsTrigger value="active" className="cursor-pointer">
                Active Projects
              </TabsTrigger>
              <TabsTrigger value="archived" className="cursor-pointer">
                Archived Projects
              </TabsTrigger>
            </TabsList>
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center flex-wrap">
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search projects..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-8"
                  disabled={!isSeoScrapingEnabled}
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors cursor-pointer"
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
                      <line x1="18" y1="6" x2="6" y2="18"></line>
                      <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                  </button>
                )}
              </div>
              <div className="flex items-center gap-2">
                <Label
                  htmlFor="status-filter"
                  className="text-gray-700 dark:text-gray-300"
                >
                  Status
                </Label>
                <Select
                  value={statusFilter}
                  onValueChange={(value) =>
                    setStatusFilter(value as ProjectStatus | "all")
                  }
                  disabled={!isSeoScrapingEnabled}
                >
                  <SelectTrigger
                    id="status-filter"
                    className="w-40 cursor-pointer"
                  >
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem className="cursor-pointer" value="all">
                      All Statuses
                    </SelectItem>
                    <SelectItem className="cursor-pointer" value="No Domain">
                      No Domain
                    </SelectItem>
                    <SelectItem className="cursor-pointer" value="In Queue">
                      In Queue
                    </SelectItem>
                    <SelectItem className="cursor-pointer" value="Analyzing">
                      Analyzing
                    </SelectItem>
                    <SelectItem className="cursor-pointer" value="Complete">
                      Complete
                    </SelectItem>
                    <SelectItem className="cursor-pointer" value="Failed">
                      Failed
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-2">
                <Label className="text-gray-700 dark:text-gray-300">
                  Date Range
                </Label>
                <Input
                  type="date"
                  value={
                    dateFilter.startDate
                      ? format(dateFilter.startDate, "yyyy-MM-dd")
                      : ""
                  }
                  onChange={(e) =>
                    setDateFilter((prev) => ({
                      ...prev,
                      startDate: e.target.value
                        ? new Date(e.target.value)
                        : null,
                    }))
                  }
                  className="w-40 cursor-pointer"
                  disabled={!isSeoScrapingEnabled}
                />
                <span className="text-gray-500 dark:text-gray-400">to</span>
                <Input
                  type="date"
                  value={
                    dateFilter.endDate
                      ? format(dateFilter.endDate, "yyyy-MM-dd")
                      : ""
                  }
                  onChange={(e) =>
                    setDateFilter((prev) => ({
                      ...prev,
                      endDate: e.target.value ? new Date(e.target.value) : null,
                    }))
                  }
                  className="w-40 cursor-pointer"
                  disabled={!isSeoScrapingEnabled}
                />
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearchQuery("");
                    setStatusFilter("all");
                    setDateFilter({ startDate: null, endDate: null });
                  }}
                  disabled={
                    searchQuery === "" &&
                    statusFilter === "all" &&
                    dateFilter.startDate === null &&
                    dateFilter.endDate === null
                  }
                  className="ml-2"
                >
                  Clear Filters
                </Button>
              </div>
            </div>
            {!isSeoScrapingEnabled ? (
              <div className="relative h-[50vh] w-full flex items-center justify-center">
                {/* Overlay for disabled feature */}
                <div className="absolute inset-0 bg-gray-200/80 dark:bg-gray-700/80 flex flex-col items-center justify-center rounded-lg">
                  <AlertCircle className="h-8 w-8 text-red-500 mb-4" />
                  <p className="text-lg font-semibold text-gray-900 dark:text-white text-center">
                    This feature is offline currently.
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-300 text-center max-w-[300px] mt-2">
                    Please contact support or try again later.
                  </p>
                  <Button
                    variant="outline"
                    className="mt-4"
                    onClick={() => setIsContactModalOpen(true)}
                  >
                    Contact Support
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <TabsContent value="active">
                  {renderProjects(paginatedProjects.active, false)}
                </TabsContent>
                <TabsContent value="archived">
                  {renderProjects(paginatedProjects.archived, true)}
                </TabsContent>
              </>
            )}
          </Tabs>
        </div>

        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="text-center">
                Create New Project
              </DialogTitle>
              <DialogDescription className="text-center mt-2">
                {isUltimatePlan ? (
                  "Create a new project to start analyzing your website's performance and reviews."
                ) : (
                  <>
                    You have {Math.max(0, projectsLeft)} of {maxProjects}{" "}
                    projects remaining.
                    <br />
                    {projectsLeft <= 0 &&
                      "Upgrade your plan to create more projects."}
                  </>
                )}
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
                disabled={isLoading || !user?.id || !isSeoScrapingEnabled}
                className="w-full flex items-center gap-2 dark:text-black"
              >
                {isLoading && <Loader2 className="h-5 w-5 animate-spin" />}
                {isLoading ? "Creating..." : "Create Project"}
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
              <DialogDescription className="text-center mt-2">
                {isFreePlan
                  ? "You've reached the maximum of 1 project on the Free plan. Upgrade to Plus (10 projects) or Ultimate (unlimited projects) to create more."
                  : "You've reached the maximum of 10 projects on the Plus plan. Upgrade to Ultimate for unlimited projects."}
              </DialogDescription>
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
        <ContactSupportModal
          open={isContactModalOpen}
          onOpenChange={setIsContactModalOpen}
          onSubmit={async (values) => {
            try {
              setIsSubmitting(true);
              const result = await submitSupportRequest(values);
              if (result.success) {
                toast.success("Support request submitted successfully!", {
                  description:
                    "Thank you for your support request. We will get back to you soon.",
                });
                setIsContactModalOpen(false);
              } else {
                toast.error(
                  result.message || "Failed to submit support request",
                );
              }
            } catch (error) {
              toast.error("An unexpected error occurred");
              console.error(error);
            } finally {
              setIsSubmitting(false);
            }
          }}
          userId={user.id}
          userEmail={user.email}
          userName={user.name || user.profile?.firstName}
          isSubmitting={isSubmitting}
        />
      </div>
    </PageContainer>
  );
}
