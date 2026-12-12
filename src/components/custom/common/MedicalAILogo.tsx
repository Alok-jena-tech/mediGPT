"use client";

import React from "react";
import { cn } from "@/lib/utils";

export interface MedicalAILogoProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeClasses = {
  sm: "h-8 w-8 rounded-xl",
  md: "h-11 w-11 rounded-2xl",
  lg: "h-20 w-20 rounded-[1.75rem]",
} as const;

const iconSizes = {
  sm: "h-4 w-4",
  md: "h-6 w-6",
  lg: "h-10 w-10",
} as const;

export function MedicalAILogo({
  size = "md",
  className,
}: MedicalAILogoProps) {
  return (
    <div
      className={cn(
        "relative flex items-center justify-center bg-gradient-to-br from-emerald-500 via-teal-600 to-blue-600 text-white shadow-lg shadow-emerald-600/20",
        sizeClasses[size],
        className
      )}
    >
      {/* Medical Cross + Heartbeat Pulse + AI Sparkle */}
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className={cn("text-white", iconSizes[size])}
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Rounded medical shield/frame */}
        <path d="M12 3a9 9 0 0 0-9 9c0 4.97 4.03 9 9 9s9-4.03 9-9" />
        {/* ECG / Heartbeat pulse line */}
        <path d="M6.5 12h2.2l1.6-3.2 2.4 6.4 1.8-3.2h3" />
        {/* AI Sparkle star at top-right */}
        <path d="M19 3v4M17 5h4" />
      </svg>
    </div>
  );
}
