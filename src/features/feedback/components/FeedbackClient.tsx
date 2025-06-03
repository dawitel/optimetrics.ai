"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, Globe } from "lucide-react";
import Link from "next/link";
import PageContainer from "@/components/layout/page-container";
import { Skeleton } from "@/components/ui/skeleton";
import { Report } from "types";
import { motion, AnimatePresence } from "framer-motion";

interface FeedbackClientProps {
  reports: Report[];
  isLoading: boolean;
}

export default function FeedbackClient({
  reports,
  isLoading,
}: FeedbackClientProps) {
  const getFeedbackStatus = (report: Report) => {
    return report.Feedback && report.Feedback.length > 0
      ? "Submitted"
      : "Pending";
  };

  if (isLoading) {
    return <SkeletonLoader />;
  }

  return (
    <PageContainer>
      <div className="flex flex-1 flex-col space-y-8 bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 transition-colors duration-300 p-8 rounded-lg shadow-sm">
        <h1 className="text-4xl font-bold tracking-tight text-gray-900 dark:text-white">
          Your Feedback
        </h1>
        {reports.length === 0 ? (
          <div className="flex items-center justify-center h-[50vh]">
            <p className="text-lg text-gray-600 dark:text-gray-400">
              No reports found. Generate a report to provide feedback.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <AnimatePresence>
              {reports.map((report, index) => (
                <motion.div
                  key={report.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: index * 0.1 }}
                  className="w-full max-w-xl"
                >
                  <Link href={`/dashboard/feedback/${report.id}`}>
                    <Card className="bg-white/90 dark:bg-gray-800/90 border border-gray-300 dark:border-gray-600 hover:shadow-2xl transition-shadow duration-300 shadow-lg cursor-pointer">
                      <CardHeader className="bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-6">
                        <div className="flex justify-between items-center">
                          <CardTitle className="text-xl font-semibold text-gray-900 dark:text-white truncate">
                            {report.title}
                          </CardTitle>
                          <Badge
                            variant={
                              report.type === "SEO" ? "default" : "secondary"
                            }
                            className="flex items-center gap-1"
                          >
                            <FileText className="h-4 w-4" />
                            {report.type}
                          </Badge>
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
                            { month: "short", day: "numeric", year: "numeric" },
                          )}
                        </p>
                        <p className="text-sm text-gray-700 dark:text-gray-300">
                          Feedback Status: {getFeedbackStatus(report)}
                        </p>
                      </CardContent>
                    </Card>
                  </Link>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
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
