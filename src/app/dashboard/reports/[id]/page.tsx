"use client";

import React, { useEffect, useState } from "react";
import { exportReportToCSV, getReport } from "@/actions/report";
import { toast } from "sonner";
import { FileText } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import PageContainer from "@/components/layout/page-container";
import BarGraph from "@/components/charts/BarGraph";
import { saveAs } from "file-saver";
import { ChartDataPoint, Report, Review, ReviewAggregateData } from "types";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { RecentReviews } from "@/features/overview/components/recent-reviews";
import { useParams } from "next/navigation";

const TopKeywords: React.FC<{
  keywords: { keyword: string; position: number; searchVolume: number }[];
}> = ({ keywords }) => {
  return (
    <Card className="bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <CardHeader className="bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900">
        <CardTitle>Top Performing Keywords</CardTitle>
        <CardDescription>
          Keywords with highest rankings and search volume.
        </CardDescription>
      </CardHeader>
      <CardContent className="bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-800">
        {!keywords || keywords.length === 0 ? (
          <div className="flex items-center justify-center h-[306px]">
            <p className="text-center text-muted-foreground">
              No keyword data available
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {keywords.slice(0, 5).map((keyword, index) => (
              <div
                className="flex items-center items-center-justify-between"
                key={index}
              >
                <div className="space-y-1">
                  <p className="text-sm font-medium font-medium-leading-none">
                    {keyword.keyword}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Search Volume: {keyword.searchVolume.toLocaleString()}
                  </p>
                </div>
                <div className="font-medium">Rank: {keyword.position}</div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default function ReportViewPage() {
  const params = useParams();
  const reportId = params.id as string;

  const [isLoading, setIsLoading] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [report, setReport] = useState<Report | null>(null);

  useEffect(() => {
    async function fetchReport() {
      setIsLoading(true);
      try {
        const report = await getReport(reportId);
        setReport(report);
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchReport();
  }, [reportId]);

  const handleExportCSV = async () => {
    if (!report) return;
    setIsExporting(true);
    try {
      const csv = await exportReportToCSV(report);
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
      saveAs(blob, `${report.title}-${report.type}.csv`);
      toast.success("Report exported as CSV");
    } catch (error) {
      toast.error("Failed to export CSV");
      console.error(error);
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportPDF = async () => {
    setIsExporting(true);
    try {
      toast.info("PDF export is being prepared...");

      const response = await fetch(`/api/export/pdf`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ reportId: report?.id }),
      });

      if (!response.ok) {
        throw new Error("Failed to export PDF");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${report?.title}-${report?.type}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);

      toast.success("PDF exported successfully");
    } catch (error) {
      toast.error("Failed to export PDF");
      console.error(error);
    } finally {
      setIsExporting(false);
    }
  };

  if (isLoading) {
    return <SkeletonLoader />;
  }

  if (!report) {
    return (
      <PageContainer>
        <div className="flex items-center justify-center h-[50vh]">
          <p className="text-lg text-muted-foreground">No report selected.</p>
        </div>
      </PageContainer>
    );
  }

  const seoMetrics = report.seoReports[0] || {};
  const reviewMetrics = report.reviews.reduce(
    (acc, review) => ({
      totalReviews: acc.totalReviews + 1,
      averageRating: acc.averageRating + review.rating,
      sentimentCounts: {
        ...acc.sentimentCounts,
        [review.sentiment || "N/A"]:
          (acc.sentimentCounts[review.sentiment || "N/A"] || 0) + 1,
      },
    }),
    {
      totalReviews: 0,
      averageRating: 0,
      sentimentCounts: {} as Record<string, number>,
    },
  );
  reviewMetrics.averageRating = reviewMetrics.totalReviews
    ? reviewMetrics.averageRating / reviewMetrics.totalReviews
    : 0;

  const keywordData: ChartDataPoint[] = report.seoReports.flatMap((seo) =>
    seo.keywordRankings.map((ranking) => ({
      date: ranking.date.toISOString(),
      value: ranking.position || 0,
    })),
  );

  const reviewData: ChartDataPoint[] = report.reviews.map((review) => ({
    date: (review.reviewDate || review.createdAt).toISOString(),
    value: review.rating,
  }));

  const topKeywords = report.seoReports
    .flatMap((seo) =>
      seo.keywordRankings
        .filter((r) => r.position && r.position <= 10)
        .map((r) => ({
          keyword: r.keyword?.keyword || "N/A",
          position: r.position || 0,
          searchVolume: r.keyword?.searchVolume || 0,
        })),
    )
    .slice(0, 5);

  const topReviews: ReviewAggregateData[] = report.reviews
    .map((review: Review) => ({
      reviewername: review.authorName || "Anonymous",
      review: review.content || "No content",
      rating: review.rating,
      imageUrl: review.data?.imageUrl,
    }))
    .slice(0, 5);

  return (
    <PageContainer>
      <div className="flex flex-1 flex-col space-y-8 bg-gray-50 dark:bg-gray-900 transition-colors duration-300 p-10 rounded-lg">
        <div className="flex justify-between items-center">
          <h1 className="text-4xl font-bold tracking-tight text-gray-900 dark:text-white">
            {report.title}
          </h1>
          <div className="flex gap-4">
            <Button
              onClick={handleExportCSV}
              disabled={isExporting}
              variant="outline"
              className="flex items-center gap-2"
            >
              <FileText className="h-4 w-4" /> Export CSV
            </Button>
            <Button
              onClick={handleExportPDF}
              disabled={isExporting}
              variant="outline"
              className="flex items-center gap-2"
            >
              <FileText className="h-4 w-4" /> Export PDF
            </Button>
          </div>
        </div>
        <p className="text-md text-gray-600 dark:text-gray-400 max-w-2xl">
          Domain: {report.domain.url}
        </p>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {report.type === "SEO" && (
              <>
                <Card className="bg-white/90 dark:bg-gray-800/90 border border-gray-300 dark:border-gray-600">
                  <CardHeader className="bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
                    <CardTitle>SEO Metrics</CardTitle>
                    <CardDescription>
                      Key performance indicators for your SEO efforts.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          Organic Traffic
                        </p>
                        <p className="text-2xl font-bold text-gray-900 dark:text-white">
                          {seoMetrics.organicTraffic?.toLocaleString() || "N/A"}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          Organic Keywords
                        </p>
                        <p className="text-2xl font-bold text-gray-900 dark:text-white">
                          {seoMetrics.organicKeywords?.toLocaleString() ||
                            "N/A"}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          Site Audit Score
                        </p>
                        <p className="text-2xl font-bold text-gray-900 dark:text-white">
                          {seoMetrics.siteAuditScore || "N/A"}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          Backlinks
                        </p>
                        <p className="text-2xl font-bold text-gray-900 dark:text-white">
                          {seoMetrics.backlinks?.toLocaleString() || "N/A"}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <BarGraph
                  data={keywordData}
                  title="Keyword Rankings Over Time"
                  description="Average keyword positions over time."
                />
                <TopKeywords keywords={topKeywords} />
              </>
            )}
            {report.type === "REVIEW" && (
              <>
                <Card className="bg-white/90 dark:bg-gray-800/90 border border-gray-300 dark:border-gray-600">
                  <CardHeader className="bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
                    <CardTitle>Review Metrics</CardTitle>
                    <CardDescription>
                      Summary of customer feedback and ratings.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          Average Rating
                        </p>
                        <p className="text-2xl font-bold text-gray-900 dark:text-white">
                          {reviewMetrics.averageRating.toFixed(1)} ⭐
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          Total Reviews
                        </p>
                        <p className="text-2xl font-bold text-gray-900 dark:text-white">
                          {reviewMetrics.totalReviews.toLocaleString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          Positive Sentiment
                        </p>
                        <p className="text-2xl font-bold text-gray-900 dark:text-white">
                          {reviewMetrics.sentimentCounts.Positive || 0}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          Negative Sentiment
                        </p>
                        <p className="text-2xl font-bold text-gray-900 dark:text-white">
                          {reviewMetrics.sentimentCounts.Negative || 0}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <BarGraph
                  data={reviewData}
                  title="Review Ratings Over Time"
                  description="Customer ratings trend over time."
                />
                <RecentReviews reviews={topReviews} />
              </>
            )}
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
                <div>
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Last Updated
                  </p>
                  <p className="text-sm text-gray-900 dark:text-white">
                    {new Date(report.updatedAt).toLocaleDateString("en-US", {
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
          <div className="flex gap-4">
            <Skeleton className="h-10 w-[120px] bg-gray-200 dark:bg-gray-700" />
            <Skeleton className="h-10 w-[120px] bg-gray-200 dark:bg-gray-700" />
          </div>
        </div>
        <Skeleton className="h-5 w-[400px] bg-gray-200 dark:bg-gray-700" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <Card className="bg-white/90 dark:bg-gray-800/90 border border-gray-300 dark:border-gray-600">
              <CardHeader className="bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
                <Skeleton className="h-6 w-[150px] bg-gray-200 dark:bg-gray-700" />
                <Skeleton className="h-4 w-[200px] bg-gray-200 dark:bg-gray-700" />
              </CardHeader>
              <CardContent className="bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i}>
                      <Skeleton className="h-4 w-[100px] bg-gray-200 dark:bg-gray-700" />
                      <Skeleton className="h-8 w-[120px] bg-gray-200 dark:bg-gray-700 mt-2" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            <Card className="bg-white/90 dark:bg-gray-800/90 border border-gray-300 dark:border-gray-600">
              <CardHeader className="bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
                <Skeleton className="h-6 w-[150px] bg-gray-200 dark:bg-gray-700" />
                <Skeleton className="h-4 w-[200px] bg-gray-200 dark:bg-gray-700" />
              </CardHeader>
              <CardContent className="bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-6">
                <div className="flex aspect-auto h-[280px] w-full items-end justify-around gap-2 pt-8">
                  {Array.from({ length: 12 }).map((_, i) => (
                    <Skeleton
                      key={i}
                      className="w-full bg-gray-200 dark:bg-gray-700"
                      style={{
                        height: `${Math.max(20, Math.random() * 100)}%`,
                      }}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>
            <Card className="bg-white/90 dark:bg-gray-800/90 border border-gray-300 dark:border-gray-600">
              <CardHeader className="bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
                <Skeleton className="h-6 w-[140px] bg-gray-200 dark:bg-gray-700" />
                <Skeleton className="h-4 w-[180px] bg-gray-200 dark:bg-gray-700" />
              </CardHeader>
              <CardContent className="bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-6">
                <div className="space-y-8">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="flex items-center">
                      <Skeleton className="h-9 w-9 rounded-full bg-gray-200 dark:bg-gray-700" />
                      <div className="ml-4 space-y-1">
                        <Skeleton className="h-4 w-[120px] bg-gray-200 dark:bg-gray-700" />
                        <Skeleton className="h-4 w-[160px] bg-gray-200 dark:bg-gray-700" />
                      </div>
                      <Skeleton className="ml-auto h-4 w-[80px] bg-gray-200 dark:bg-gray-700" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
          <div className="space-y-8">
            <Card className="bg-white/90 dark:bg-gray-800/90 border border-gray-300 dark:border-gray-600">
              <CardHeader className="bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
                <Skeleton className="h-6 w-[150px] bg-gray-200 dark:bg-gray-700" />
                <CardDescription>
                  <Skeleton className="h-4 w-[200px] bg-gray-200 dark:bg-gray-700" />
                </CardDescription>
              </CardHeader>
              <CardContent className="bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-6 space-y-4">
                {Array.from({ length: 4 }).map((_, i) => (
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
