"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, Globe, Search, Archive, ArchiveRestore } from "lucide-react";
import Link from "next/link";
import PageContainer from "@/components/layout/page-container";
import { Skeleton } from "@/components/ui/skeleton";
import { Report, UserProfile } from "types";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { format } from "date-fns";
import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { toast } from "sonner";
import { onArchiveReport, onUnarchiveReport } from "@/actions/report";
import clsx from "clsx";

type ReportStatus = "Pending" | "In Progress" | "Complete";

interface ReportsClientProps {
  reports: Report[];
  isLoading: boolean;
  user: UserProfile;
}

export default function ReportsClient({
  reports,
  isLoading,
  user,
}: ReportsClientProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState({ active: 1, archived: 1 });
  const [statusFilter, setStatusFilter] = useState<ReportStatus | "all">("all");
  const [dateFilter, setDateFilter] = useState<{
    startDate: Date | null;
    endDate: Date | null;
  }>({ startDate: null, endDate: null });
  const reportsPerPage = 6;
  const router = useRouter();

  const getReportStatus = (
    report: Report,
  ): { status: ReportStatus; color: string } => {
    if (report.type === "SEO" && report.seoReports.length > 0) {
      return report.seoReports[0].siteAuditScore
        ? { status: "Complete", color: "default" }
        : { status: "In Progress", color: "primary" };
    } else if (report.type === "REVIEW" && report.reviews.length > 0) {
      return report.reviews.length >= 5
        ? { status: "Complete", color: "default" }
        : { status: "In Progress", color: "primary" };
    }
    return { status: "Pending", color: "secondary" };
  };

  const filteredReports = useMemo(() => {
    return {
      active: reports.filter(
        (report) =>
          !report.isArchived &&
          report.title.toLowerCase().includes(searchQuery.toLowerCase()) &&
          (statusFilter === "all" ||
            getReportStatus(report).status === statusFilter) &&
          (!dateFilter.startDate ||
            !dateFilter.endDate ||
            (new Date(report.createdAt) >= dateFilter.startDate &&
              new Date(report.createdAt) <= dateFilter.endDate)),
      ),
      archived: reports.filter(
        (report) =>
          report.isArchived &&
          report.title.toLowerCase().includes(searchQuery.toLowerCase()) &&
          (statusFilter === "all" ||
            getReportStatus(report).status === statusFilter) &&
          (!dateFilter.startDate ||
            !dateFilter.endDate ||
            (new Date(report.createdAt) >= dateFilter.startDate &&
              new Date(report.createdAt) <= dateFilter.endDate)),
      ),
    };
  }, [reports, searchQuery, statusFilter, dateFilter]);

  const totalPages = {
    active: Math.ceil(filteredReports.active.length / reportsPerPage),
    archived: Math.ceil(filteredReports.archived.length / reportsPerPage),
  };

  const paginatedReports = {
    active: filteredReports.active.slice(
      (currentPage.active - 1) * reportsPerPage,
      currentPage.active * reportsPerPage,
    ),
    archived: filteredReports.archived.slice(
      (currentPage.archived - 1) * reportsPerPage,
      currentPage.archived * reportsPerPage,
    ),
  };

  const handleArchiveReport = async (reportId: string) => {
    try {
      await onArchiveReport(reportId);
      toast.success("Report archived successfully!");
      router.refresh();
    } catch (error) {
      console.error("Failed to archive report:", error);
      toast.error("Failed to archive report. Please try again.");
    }
  };

  const handleUnarchiveReport = async (reportId: string) => {
    try {
      await onUnarchiveReport(reportId);
      toast.success("Report unarchived successfully!");
      router.refresh();
    } catch (error) {
      console.error("Failed to unarchive report:", error);
      toast.error("Failed to unarchive report. Please try again.");
    }
  };

  const renderReports = (reportsList: Report[], isArchived: boolean) => (
    <>
      {reportsList.length === 0 ? (
        <div className="flex items-center justify-center h-[50vh]">
          <p className="text-lg text-gray-600 dark:text-gray-400">
            No {isArchived ? "archived" : "active"} reports found.{" "}
            {isArchived ? "Unarchive a report or " : ""}adjust filters.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <AnimatePresence>
              {reportsList.map((report, index) => {
                const { status, color } = getReportStatus(report);
                const cardContent = (
                  <Card
                    className={clsx(
                      "bg-white/90 dark:bg-gray-800/90 border border-gray-300 dark:border-gray-600",
                      !isArchived &&
                        "hover:shadow-2xl transition-shadow duration-300 shadow-lg cursor-pointer",
                    )}
                  >
                    <CardHeader className="bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-6">
                      <div className="flex justify-between items-center">
                        <CardTitle className="text-xl font-semibold text-gray-900 dark:text-white truncate">
                          {report.title}
                        </CardTitle>
                        <div className="flex items-center gap-2">
                          <Badge
                            variant={color as any}
                            className="flex items-center gap-1"
                          >
                            <FileText className="h-4 w-4" />
                            {status}
                          </Badge>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              isArchived
                                ? handleUnarchiveReport(report.id)
                                : handleArchiveReport(report.id);
                            }}
                            title={
                              isArchived ? "Unarchive Report" : "Archive Report"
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
                      <div className="flex items-center gap-2">
                        <Globe className="h-4 w-4 text-blue-500" />
                        <p className="text-sm text-gray-700 dark:text-gray-300 truncate">
                          {report.domain.url}
                        </p>
                      </div>
                      <p className="text-xs text-gray-600 dark:text-gray-400">
                        Created:{" "}
                        {new Date(report.createdAt).toLocaleDateString(
                          "en-US",
                          {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          },
                        )}
                      </p>
                      <p className="text-sm text-gray-700 dark:text-gray-300">
                        Type: {report.type}
                      </p>
                    </CardContent>
                  </Card>
                );

                return (
                  <motion.div
                    key={report.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ delay: index * 0.1 }}
                    className="w-full max-w-xl"
                  >
                    {isArchived ? (
                      cardContent
                    ) : (
                      <Link href={`/dashboard/reports/${report.id}`}>
                        {cardContent}
                      </Link>
                    )}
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

  if (isLoading) {
    return <SkeletonLoader />;
  }

  return (
    <PageContainer>
      <div className="flex flex-1 flex-col bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 transition-colors duration-300 p-8 rounded-lg shadow-sm">
        <div className="sticky top-0 z-10 bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 pt-5 pb-4 -mt-8 -mx-8 px-8 border-b border-gray-200 dark:border-gray-700">
          <div className="flex justify-between items-center flex-wrap gap-4 mb-4">
            <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
              Your Reports
            </h1>
          </div>

          <Tabs defaultValue="active" className="w-full">
            <TabsList className="mb-4">
              <TabsTrigger value="active" className="cursor-pointer">
                Active Reports
              </TabsTrigger>
              <TabsTrigger value="archived" className="cursor-pointer">
                Archived Reports
              </TabsTrigger>
            </TabsList>
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center flex-wrap">
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search reports..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-8"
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
                    setStatusFilter(value as ReportStatus | "all")
                  }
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
                    <SelectItem className="cursor-pointer" value="Pending">
                      Pending
                    </SelectItem>
                    <SelectItem className="cursor-pointer" value="In Progress">
                      In Progress
                    </SelectItem>
                    <SelectItem className="cursor-pointer" value="Complete">
                      Complete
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
            <TabsContent value="active">
              {renderReports(paginatedReports.active, false)}
            </TabsContent>
            <TabsContent value="archived">
              {renderReports(paginatedReports.archived, true)}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </PageContainer>
  );
}

function SkeletonLoader() {
  return (
    <PageContainer>
      <div className="flex flex-1 flex-col space-y-8 bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 transition-colors duration-300 p-8 rounded-lg shadow-sm">
        <Skeleton className="h-10 w-[250px] bg-gray-200 dark:bg-gray-700" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {Array.from({ length: 4 }).map((_, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.1 }}
              className="w-full max-w-xl"
            >
              <Card className="bg-white/90 dark:bg-gray-800/90 border border-gray-300 dark:border-gray-600 shadow-lg">
                <CardHeader className="bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-6">
                  <Skeleton className="h-6 w-[150px] bg-gray-200 dark:bg-gray-700" />
                </CardHeader>
                <CardContent className="bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-6 space-y-6">
                  <Skeleton className="h-4 w-[200px] bg-gray-200 dark:bg-gray-700" />
                  <Skeleton className="h-3 w-[120px] bg-gray-200 dark:bg-gray-700" />
                  <Skeleton className="h-4 w-[100px] bg-gray-200 dark:bg-gray-700" />
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </PageContainer>
  );
}
