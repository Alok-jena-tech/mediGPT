"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface BackButtonProps {
  label?: string;
  href?: string;
}

export function BackButton({ label = "Back", href }: BackButtonProps) {
  const router = useRouter();

  const handleClick = () => {
    if (href) router.push(href);
    else router.back();
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={handleClick}
      className="gap-1.5"
    >
      <ArrowLeft className="h-4 w-4" />
      {label}
    </Button>
  );
}
