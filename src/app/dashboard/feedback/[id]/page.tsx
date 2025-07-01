"use client";

import React, { useEffect, useState } from "react";
import { submitFeedback } from "@/actions/feedback-actions";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import PageContainer from "@/components/layout/page-container";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Report } from "types";
import { redirect, useParams } from "next/navigation";
import { getReport } from "@/actions/report";

export default function FeedbackViewPage() {
  const params = useParams();
  const reportId = params.id as string;
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [report, setReport] = useState<Report | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [ratings, setRatings] = useState({
    organicTrafficRating: 0,
    organicKeywordsRating: 0,
    siteAuditScoreRating: 0,
    backlinksRating: 0,
    averageRatingRating: 0,
    totalReviewsRating: 0,
    positiveSentimentRating: 0,
    negativeSentimentRating: 0,
  });
  const [comments, setComments] = useState("");

  useEffect(() => {
    async function fetchReport() {
      if (!reportId) {
        toast.error("Report does not exist");
        setIsLoading(false);
        return;
      }
      try {
        const fetchedReport = await getReport(reportId);
        if (!fetchedReport) {
          toast.error("Report not found");
        } else {
          setReport(fetchedReport);
        }
      } catch (error) {
        toast.error("Failed to fetch project");
        console.error(error);
      }
      setIsLoading(false);
    }
    fetchReport();
  }, [reportId]);

  const handleRatingChange = (key: keyof typeof ratings, value: number[]) => {
    setRatings((prev) => ({ ...prev, [key]: value[0] }));
  };

  const handleSubmit = async () => {
    if (!report) return;
    setIsModalOpen(true);
  };

  const confirmSubmit = async () => {
    if (!report) return;
    setIsSubmitting(true);
    try {
      const result = await submitFeedback({
        reportId: report.id,
        reportType: report.type,
        ratings,
        comments,
      });
      if (result.success) {
        toast.success("Feedback submitted successfully");
        setIsModalOpen(false);
        redirect("/dashboard/feedback");
      } else {
        throw new Error("Failed to submit feedback");
      }
    } catch (error) {
      toast.error("Failed to submit feedback");
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <SkeletonLoader />;
  }

  if (!report) {
    return (
      <PageContainer>
        <div className="flex items-center justify-center h-[50vh]">
          <p className="text-lg text-muted-foreground">No report found.</p>
        </div>
      </PageContainer>
    );
  }

  const isSeoReport = report?.type === "SEO";
  const hasFeedback = report?.Feedback && report.Feedback.length > 0;
  const feedback =
    report?.Feedback && report.Feedback.length > 0 ? report.Feedback[0] : null;

  const metrics =
    report && isSeoReport
      ? [
          {
            key: "organicTrafficRating",
            label: "Organic Traffic",
            value: report.seoReports[0]?.organicTraffic,
          },
          {
            key: "organicKeywordsRating",
            label: "Organic Keywords",
            value: report.seoReports[0]?.organicKeywords,
          },
          {
            key: "siteAuditScoreRating",
            label: "Site Audit Score",
            value: report.seoReports[0]?.siteAuditScore,
          },
          {
            key: "backlinksRating",
            label: "Backlinks",
            value: report.seoReports[0]?.backlinks,
          },
        ]
      : report
        ? [
            {
              key: "averageRatingRating",
              label: "Average Rating",
              value:
                report.reviews.reduce((sum, r) => sum + r.rating, 0) /
                (report.reviews.length || 1),
            },
            {
              key: "totalReviewsRating",
              label: "Total Reviews",
              value: report.reviews.length,
            },
            {
              key: "positiveSentimentRating",
              label: "Positive Sentiment",
              value: report.reviews.filter((r) => r.sentiment === "POSITIVE")
                .length,
            },
            {
              key: "negativeSentimentRating",
              label: "Negative Sentiment",
              value: report.reviews.filter((r) => r.sentiment === "NEGATIVE")
                .length,
            },
          ]
        : [];
  return (
    <PageContainer>
      <div className="flex flex-1 flex-col space-y-8 bg-gray-50 dark:bg-gray-900 transition-colors duration-300 p-10 rounded-lg">
        <div className="flex justify-between items-center">
          <h1 className="text-4xl font-bold tracking-tight text-gray-900 dark:text-white">
            Feedback for {report.title}
          </h1>
        </div>
        <p className="text-md text-gray-600 dark:text-gray-400 max-w-2xl">
          Domain: {report.domain.url}
        </p>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <Card className="bg-white/90 dark:bg-gray-800/90 border border-gray-300 dark:border-gray-600">
              <CardHeader className="bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
                <CardTitle>
                  {hasFeedback ? "Feedback Details" : "Provide Feedback"}
                </CardTitle>
                <CardDescription>
                  {hasFeedback
                    ? "View your submitted feedback."
                    : "Rate the accuracy of each metric (0-10) to help improve our AI model."}
                </CardDescription>
              </CardHeader>
              <CardContent className="bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-6 space-y-6">
                {metrics.map(({ key, label, value }) => (
                  <div
                    key={key}
                    className="grid grid-cols-5 gap-4 items-center"
                  >
                    <div className="col-span-2">
                      <Label
                        htmlFor={key}
                        className="text-gray-700 dark:text-gray-300"
                      >
                        {label} (Value: {value?.toFixed(2) || "N/A"})
                      </Label>
                    </div>
                    <div className="col-span-2">
                      {hasFeedback ? (
                        <Input
                          value={(feedback as any)?.[key]?.toFixed(1) || "N/A"}
                          disabled
                          className="w-full bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white"
                          aria-label={`Rating for ${label}`}
                        />
                      ) : (
                        <Slider
                          id={key}
                          min={0}
                          max={10}
                          step={0.1}
                          value={[ratings[key as keyof typeof ratings]]}
                          onValueChange={(value) =>
                            handleRatingChange(
                              key as keyof typeof ratings,
                              value,
                            )
                          }
                          className="w-full"
                          aria-label={`Rate ${label}`}
                        />
                      )}
                    </div>
                    <div className="col-span-1 text-right">
                      <span className="text-sm text-gray-900 dark:text-white">
                        {hasFeedback
                          ? (feedback as any)?.[key]?.toFixed(1) || "N/A"
                          : ratings[key as keyof typeof ratings].toFixed(1)}
                        &nbsp; / 10
                      </span>
                    </div>
                  </div>
                ))}
                <div className="space-y-2 mt-2">
                  <Label
                    htmlFor="comments"
                    className="text-gray-700 dark:text-gray-300"
                  >
                    Additional Comments
                  </Label>
                  {hasFeedback ? (
                    <Input
                      value={feedback?.comments || "No comments provided"}
                      disabled
                      className="bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white"
                      aria-label="Submitted comments"
                    />
                  ) : (
                    <Textarea
                      id="comments"
                      value={comments}
                      onChange={(e) => setComments(e.target.value)}
                      placeholder="Share any additional feedback..."
                      className="w-full bg-white dark:bg-gray-800 mt-3 border-gray-300 dark:border-gray-600"
                      rows={4}
                      aria-label="Additional comments"
                    />
                  )}
                </div>
                {!hasFeedback && (
                  <Button
                    onClick={handleSubmit}
                    disabled={isSubmitting}
                    className="w-full bg-orange-500 text-white hover:bg-orange-600 dark:bg-orange-600 dark:hover:bg-orange-700 transition-colors duration-200"
                  >
                    {isSubmitting ? "Submitting..." : "Submit Feedback"}
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>
          <div className="space-y-8">
            <Card className="bg-white/90 dark:bg-gray-800/90 border border-gray-300 dark:border-gray-600">
              <CardHeader className="bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
                <CardTitle>Overview</CardTitle>
                <CardDescription>Summary of report details.</CardDescription>
              </CardHeader>
              <CardContent className="bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-6 space-y-4">
                <div>
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Report Type
                  </p>
                  <p className="text-sm text-gray-900 dark:text-white">
                    {report.type}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Domain
                  </p>
                  <p className="text-sm text-gray-900 dark:text-white">
                    {report.domain.url}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Created
                  </p>
                  <p className="text-sm text-gray-900 dark:text-white">
                    {new Date(report.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent className="bg-white dark:bg-gray-800">
            <DialogHeader>
              <DialogTitle className="text-center">
                Confirm Feedback Submission
              </DialogTitle>
              <DialogDescription className="text-center mt-3 dark:text-white text-black">
                Are you sure you want to submit this feedback? You will not be
                able to edit it later.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="flex justify-center gap-2">
              <Button
                variant="outline"
                onClick={() => setIsModalOpen(false)}
                className="flex-1 border-gray-300 dark:border-gray-600"
              >
                Cancel
              </Button>
              <Button
                onClick={confirmSubmit}
                disabled={isSubmitting}
                className="flex-1 bg-orange-500 text-white dark:text-black hover:bg-orange-600 dark:bg-orange-600 dark:hover:bg-orange-700"
              >
                {isSubmitting ? "Submitting..." : "Confirm"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </PageContainer>
  );
}

function SkeletonLoader() {
  return (
    <PageContainer>
      <div className="flex flex-1 flex-col space-y-8 bg-gray-50 dark:bg-gray-900 transition-colors duration-300 p-10 rounded-lg">
        <div className="flex justify-between items-center">
          <Skeleton className="h-10 w-[300px] bg-gray-200 dark:bg-gray-700" />
        </div>
        <Skeleton className="h-5 w-[400px] bg-gray-200 dark:bg-gray-700" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <Card className="bg-white/90 dark:bg-gray-800/90 border border-gray-300 dark:border-gray-600">
              <CardHeader className="bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
                <Skeleton className="h-6 w-[150px] bg-gray-200 dark:bg-gray-700" />
                <Skeleton className="h-4 w-[200px] bg-gray-200 dark:bg-gray-700" />
              </CardHeader>
              <CardContent className="bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-6 space-y-6">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="space-y-2">
                    <Skeleton className="h-4 w-[100px] bg-gray-200 dark:bg-gray-700" />
                    <Skeleton className="h-3 w-full bg-gray-200 dark:bg-gray-700" />
                  </div>
                ))}
                <Skeleton className="h-24 w-full bg-gray-200 dark:bg-gray-700" />
                <Skeleton className="h-10 w-[150px] bg-gray-200 dark:bg-gray-700" />
              </CardContent>
            </Card>
          </div>
          <div className="space-y-8">
            <Card className="bg-white/90 dark:bg-gray-800/90 border border-gray-300 dark:border-gray-600">
              <CardHeader className="bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
                <Skeleton className="h-6 w-[150px] bg-gray-200 dark:bg-gray-700" />
                <Skeleton className="h-4 w-[200px] bg-gray-200 dark:bg-gray-700" />
              </CardHeader>
              <CardContent className="bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-6 space-y-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i}>
                    <Skeleton className="h-4 w-[100px] bg-gray-200 dark:bg-gray-700" />
                    <Skeleton className="h-4 w-[150px] bg-gray-200 dark:bg-gray-700 mt-1" />
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </PageContainer>
  );
}
