"use client";

import React, { Suspense } from "react";
import { GlobalConfirmationDialog } from "@/components/custom/common/GlobalConfirmationDialog";
import Loader from "@/components/custom/common/Loader";
import { ProfessionalToaster } from "@/components/ui/professional-toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import QueryClientProvider from "@/context/QueryClientProvider";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider>
      <Suspense fallback={<Loader message="Initializing MediGPT..." />}>
        <TooltipProvider>
          {children}
          <GlobalConfirmationDialog />
          <ProfessionalToaster />
        </TooltipProvider>
      </Suspense>
    </QueryClientProvider>
  );
}
