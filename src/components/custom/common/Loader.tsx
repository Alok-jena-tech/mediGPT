"use client";

import React from "react";
import { motion } from "framer-motion";

export interface LoaderProps {
  message?: string;
}

export default function Loader({
  message = "Loading MediGPT workspace...",
}: LoaderProps) {
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-white/75 backdrop-blur-xl">
      <div className="relative flex flex-col items-center">
        <div className="relative flex h-28 w-28 items-center justify-center">
          <motion.div
            animate={{ scale: [1, 1.2, 1], opacity: [0.1, 0.3, 0.1] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="absolute inset-0 rounded-full bg-emerald-500/15 blur-2xl"
          />

          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0 rounded-full border-2 border-t-emerald-500/60 border-r-transparent border-b-emerald-500/10 border-l-transparent"
          />

          <motion.div
            animate={{ scale: [1, 1.08, 1] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            className="relative z-10 flex h-20 w-20 items-center justify-center rounded-[2rem] bg-gradient-to-br from-emerald-500/20 to-blue-600/20 border border-emerald-200/70 shadow-xl"
          >
            <svg
              className="h-9 w-9 text-emerald-700"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.5}
                d="M12 4v16m8-8H4"
              />
            </svg>
          </motion.div>
        </div>

        <div className="mt-8 text-center">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Medi<span className="text-emerald-600">GPT</span>
          </h2>
          <p className="mt-1 text-xs font-medium text-slate-500">{message}</p>
        </div>
      </div>
    </div>
  );
}
