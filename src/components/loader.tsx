"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export default function Loader() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check if userPlan is in localStorage
    const plan = localStorage.getItem("userPlan");
    if (plan) {
      setIsLoading(false);
    }
  }, []);

  if (!isLoading) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-gray-100 dark:bg-gray-900 bg-opacity-75 dark:bg-opacity-75 z-50">
      <div className="flex flex-col items-center gap-4">
        <div className="relative w-16 h-16">
          {/* Pulsing Ring */}
          <div
            className={cn(
              "absolute inset-0 rounded-full border-4 border-orange-500 dark:border-orange-400",
              "animate-pulse opacity-50",
            )}
          />
          {/* Orbiting Dots */}
          <div
            className={cn(
              "absolute inset-0 flex items-center justify-center",
              "animate-spin",
            )}
          >
            <div className="w-4 h-4 bg-orange-500 dark:bg-orange-400 rounded-full absolute top-0 left-1/2 -translate-x-1/2" />
            <div className="w-4 h-4 bg-orange-500 dark:bg-orange-400 rounded-full absolute bottom-0 left-1/2 -translate-x-1/2" />
          </div>
        </div>
        <p className="text-gray-800 dark:text-gray-100 font-semibold text-lg">
          Analyzing Your Plan...
        </p>
      </div>
      <style jsx>{`
        @keyframes pulse {
          0%,
          100% {
            transform: scale(1);
            opacity: 0.5;
          }
          50% {
            transform: scale(1.2);
            opacity: 0.8;
          }
        }
        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </div>
  );
}
