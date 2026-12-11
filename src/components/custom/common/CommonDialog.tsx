"use client";

import React from "react";
import type { LucideIcon } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export interface CommonDialogProps {
  open: boolean;
  onClose: (open: boolean) => void;
  title?: string;
  description?: string;
  icon?: LucideIcon;
  children: React.ReactNode;
  className?: string;
  maxWidth?: string;
  contentClassName?: string;
  showClose?: boolean;
}

export function CommonDialog({
  open,
  onClose,
  title,
  description,
  icon: Icon,
  children,
  className,
  maxWidth = "max-w-2xl",
  contentClassName,
  showClose = true,
}: CommonDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent
        showCloseButton={showClose}
        className={cn(
          "w-[95vw] md:w-full rounded-[1.5rem] md:rounded-[2rem] border border-emerald-100 shadow-2xl shadow-emerald-900/10 p-0 overflow-hidden bg-white",
          maxWidth,
          className
        )}
      >
        {title && (
          <div className="p-6 md:p-8 pb-4">
            <DialogHeader className="relative">
              <div className="flex items-center gap-3 mb-2">
                {Icon && (
                  <div className="w-10 h-10 rounded-2xl bg-emerald-50 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5 text-emerald-600" />
                  </div>
                )}
                <div className="flex-1">
                  <DialogTitle className="text-xl font-bold tracking-tight text-slate-900">
                    {title}
                  </DialogTitle>
                </div>
              </div>
              {description && (
                <p className="text-xs text-slate-500 font-medium px-1 max-w-[90%]">
                  {description}
                </p>
              )}
            </DialogHeader>
          </div>
        )}

        <div
          className={cn(
            "px-6 md:px-8 pb-8 overflow-y-auto custom-scrollbar max-h-[min(85vh,700px)]",
            contentClassName
          )}
        >
          {children}
        </div>
      </DialogContent>
    </Dialog>
  );
}
