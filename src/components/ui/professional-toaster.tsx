"use client";

import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "@/components/ui/professional-toast";
import { useUIStore } from "@/store/uiStore";

export function ProfessionalToaster() {
  const toasts = useUIStore((s) => s.toasts);

  return (
    <ToastProvider>
      {toasts.map(({ id, title, description, variant, duration, open }) => (
        <Toast
          key={id}
          id={id}
          variant={variant}
          duration={duration}
          open={open}
        >
          <div className="flex-1">
            {title && <ToastTitle>{title}</ToastTitle>}
            {description && <ToastDescription>{description}</ToastDescription>}
          </div>
          <ToastClose id={id} />
        </Toast>
      ))}
      <ToastViewport />
    </ToastProvider>
  );
}
