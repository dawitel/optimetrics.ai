// src/features/analysis/components/analysis-view-page.tsx
"use client";

import PageContainer from "@/components/layout/page-container";
import React, { useState } from "react";
import SiteUrlForm from "./SiteUrlForm";
import ProgressDisplay from "./ProgressDisplay";

export default function AnalysisViewPage() {
  const [triggerAnalysis, setTriggerAnalysis] = useState(false);

  const handleUrlSubmit = (url: string) => {
    setTriggerAnalysis(true);
  };

  const handleReset = () => {
    setTriggerAnalysis(false);
  };

  return (
    <PageContainer>
      <div className="flex flex-1 flex-col space-y-2 bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 transition-colors duration-300">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex justify-start">
            <SiteUrlForm onSubmit={handleUrlSubmit} />
          </div>
          <div className="flex justify-end">
            <ProgressDisplay
              triggerAnalysis={triggerAnalysis}
              onReset={handleReset}
            />
          </div>
        </div>
      </div>
    </PageContainer>
  );
}
