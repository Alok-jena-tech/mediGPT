"use client";

import React, { Suspense } from "react";
import Loader from "@/components/custom/common/Loader";
import { ProfessionalToaster } from "@/components/ui/professional-toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ConfirmationProvider } from "@/context/ConfirmationContext";
import QueryClientProvider from "@/context/QueryClientProvider";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider>
      <Suspense fallback={<Loader message="Initializing MediGPT..." />}>
        <ConfirmationProvider>
          <TooltipProvider>
            {children}
            <ProfessionalToaster />
          </TooltipProvider>
        </ConfirmationProvider>
      </Suspense>
    </QueryClientProvider>
  );
}
