"use client";

import React from "react";
import { motion } from "framer-motion";
import { MedicalAILogo } from "@/components/custom/common/MedicalAILogo";

export interface LoaderProps {
  message?: string;
}

export default function Loader({
  message = "Preparing your Medical AI assistant...",
}: LoaderProps) {
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-white/85 backdrop-blur-xl">
      <div className="relative flex flex-col items-center px-6 text-center">
        <div className="relative flex h-28 w-28 items-center justify-center">
          {/* Soft ambient medical glow */}
          <motion.div
            animate={{ scale: [1, 1.25, 1], opacity: [0.2, 0.45, 0.2] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="absolute inset-0 rounded-full bg-emerald-400/25 blur-2xl"
          />

          {/* Smooth rotating ring */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2.6, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0 rounded-full border-2 border-t-emerald-500 border-r-teal-400/30 border-b-transparent border-l-transparent"
          />

          {/* Medical AI Brand Emblem */}
          <motion.div
            animate={{ scale: [1, 1.06, 1] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
            className="relative z-10"
          >
            <MedicalAILogo size="lg" />
          </motion.div>
        </div>

        <div className="mt-7 space-y-2">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Medi<span className="text-emerald-600">GPT</span>
          </h2>
          <p className="text-sm font-medium text-slate-500">{message}</p>

          <div className="flex items-center justify-center gap-1.5 pt-1">
            {[0, 1, 2].map((dot) => (
              <motion.span
                key={dot}
                animate={{ opacity: [0.25, 1, 0.25], scale: [0.9, 1.15, 0.9] }}
                transition={{
                  duration: 1.1,
                  repeat: Infinity,
                  delay: dot * 0.2,
                }}
                className="h-1.5 w-1.5 rounded-full bg-emerald-600"
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
