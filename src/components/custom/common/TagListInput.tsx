"use client";

import React, { useState } from "react";
import { Plus, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export interface TagListInputProps {
  items: string[];
  onChange: (nextItems: string[]) => void;
  placeholder?: string;
  badgeVariant?: "default" | "secondary" | "warning" | "emergency" | "outline";
}

export function TagListInput({
  items,
  onChange,
  placeholder = "Type and press Add...",
  badgeVariant = "outline",
}: TagListInputProps) {
  const [draft, setDraft] = useState("");

  const handleAdd = () => {
    const cleaned = draft.trim();
    if (!cleaned) return;
    const exists = items.some((i) => i.toLowerCase() === cleaned.toLowerCase());
    if (!exists) {
      onChange([...items, cleaned]);
    }
    setDraft("");
  };

  const handleRemove = (target: string) => {
    onChange(items.filter((i) => i !== target));
  };

  return (
    <div className="space-y-2.5">
      <div className="flex gap-2">
        <Input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleAdd();
            }
          }}
          placeholder={placeholder}
          className="bg-white"
        />
        <Button type="button" variant="outline" onClick={handleAdd} className="shrink-0">
          <Plus className="h-4 w-4" />
          Add
        </Button>
      </div>

      {items.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {items.map((item) => (
            <Badge
              key={item}
              variant={badgeVariant}
              className="gap-1.5 px-2.5 py-1 text-xs"
            >
              <span>{item}</span>
              <button
                type="button"
                onClick={() => handleRemove(item)}
                className="rounded-full hover:opacity-70"
                aria-label={`Remove ${item}`}
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
