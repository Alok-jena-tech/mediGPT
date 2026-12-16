"use client";

import React, { useRef, useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  Check,
  Copy,
  FileText,
  Image as ImageIcon,
  RotateCcw,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import { AiQueryMarkdown } from "@/components/custom/ai-query/AiQueryMarkdown";
import { Button } from "@/components/ui/button";
import { useProfessionalToast } from "@/hooks/use-professional-toast";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "@/types/chat";

interface ChatMessageBubbleProps {
  message: ChatMessage;
  isLatestAssistant?: boolean;
  isStreaming?: boolean;
  disabledActions?: boolean;
  onRegenerate?: (messageId: string) => void;
  onSelectFollowUp?: (question: string) => void;
}

export function ChatMessageBubble({
  message,
  isLatestAssistant = false,
  isStreaming = false,
  disabledActions = false,
  onRegenerate,
  onSelectFollowUp,
}: ChatMessageBubbleProps) {
  const { toast } = useProfessionalToast();
  const [copied, setCopied] = useState(false);
  const [selectedCitationIndex, setSelectedCitationIndex] = useState<
    number | null
  >(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const citations = message.citations ?? [];
  const activeCitation = citations.find(
    (c) => c.index === selectedCitationIndex
  );

  const handleCopy = async () => {
    if (!message.content) return;
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      toast.success("Copied response to clipboard");
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy to clipboard");
    }
  };

  if (message.role === "user") {
    const attachmentMatch = message.content.match(
      /^Attached (image|file): ([^\n]+)\n\n([\s\S]*)$/
    );
    return (
      <div className="flex justify-end">
        <div className="max-w-[82%] sm:max-w-[74%] rounded-2xl rounded-br-sm bg-gradient-to-br from-emerald-600 to-teal-600 px-4 py-3 text-sm leading-relaxed text-white shadow-sm space-y-2">
          {message.local_image_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={message.local_image_url}
              alt={attachmentMatch ? attachmentMatch[2] : "Uploaded medical image"}
              className="max-h-56 w-auto rounded-xl border border-white/25 object-contain bg-black/10"
            />
          )}
          {attachmentMatch && (
            <div className="inline-flex max-w-full items-center gap-1.5 rounded-lg bg-white/15 px-2.5 py-1 text-xs font-medium text-white">
              {attachmentMatch[1] === "image" ? (
                <ImageIcon className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <FileText className="h-3.5 w-3.5 shrink-0" />
              )}
              <span className="truncate">{attachmentMatch[2]}</span>
            </div>
          )}
          <p className="whitespace-pre-wrap break-words">
            {attachmentMatch ? attachmentMatch[3] : message.content}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3">
      <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 border border-emerald-200/80 shadow-xs">
        <Stethoscope className="h-4 w-4" />
      </div>

      <div className="min-w-0 flex-1 space-y-3">
        <div className="rounded-2xl rounded-tl-sm border border-slate-200/80 bg-white px-4 py-3.5 sm:px-5 sm:py-4 shadow-xs">
          {message.emergency_alert && (
            <div
              role="alert"
              className="medical-alert mb-3.5 flex items-start gap-2.5 rounded-xl border border-red-300 bg-red-50 px-3.5 py-3 text-xs sm:text-sm text-red-900"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              <div>
                <p className="font-semibold text-red-900">
                  Urgent Safety Notice
                </p>
                <p className="mt-0.5 leading-relaxed text-red-800">
                  These symptoms may indicate a medical emergency. Please seek
                  immediate in-person care or contact local emergency services
                  right away.
                </p>
              </div>
            </div>
          )}

          {message.content ? (
            <div className="relative">
              <AiQueryMarkdown content={message.content} />
              {isStreaming && (
                <span
                  aria-label="Streaming response"
                  className="ml-1 inline-block h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-500 align-middle"
                />
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2 py-1 text-sm text-slate-500">
              <span className="h-2 w-2 animate-bounce rounded-full bg-emerald-500 [animation-delay:-0.3s]" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-emerald-500 [animation-delay:-0.15s]" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-emerald-500" />
              <span className="ml-1 text-xs font-medium text-slate-500">
                Analyzing carefully...
              </span>
            </div>
          )}

          {!isStreaming && message.content && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleCopy}
                  className="h-7 px-2 text-xs text-slate-500 hover:text-slate-900 hover:bg-slate-100"
                >
                  {copied ? (
                    <>
                      <Check className="mr-1 h-3.5 w-3.5 text-emerald-600" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="mr-1 h-3.5 w-3.5" />
                      Copy
                    </>
                  )}
                </Button>

                {isLatestAssistant && onRegenerate && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={disabledActions}
                    onClick={() => onRegenerate(message.id)}
                    className="h-7 px-2 text-xs text-slate-500 hover:text-slate-900 hover:bg-slate-100"
                  >
                    <RotateCcw className="mr-1 h-3.5 w-3.5" />
                    Regenerate
                  </Button>
                )}
              </div>

              {message.model_used && (
                <span className="text-[11px] text-slate-400">
                  {message.model_used}
                </span>
              )}
            </div>
          )}

          {!isStreaming && citations.length > 0 && (
            <div className="mt-3 border-t border-slate-100 pt-3 space-y-2">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <BookOpen className="h-3.5 w-3.5 text-emerald-600" />
                Sources Cited ({citations.length})
              </p>

              <div className="flex flex-wrap gap-1.5">
                {citations.map((cite) => {
                  const isOpen = selectedCitationIndex === cite.index;
                  return (
                    <button
                      key={`${cite.index}-${cite.document_title}`}
                      type="button"
                      onClick={() =>
                        setSelectedCitationIndex(isOpen ? null : cite.index)
                      }
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs transition-colors",
                        isOpen
                          ? "border-emerald-400 bg-emerald-50 text-emerald-900 font-medium"
                          : "border-slate-200 bg-slate-50 text-slate-700 hover:border-emerald-300 hover:bg-emerald-50/60"
                      )}
                    >
                      <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded bg-emerald-600 px-1 text-[10px] font-bold text-white">
                        {cite.index}
                      </span>
                      <span className="max-w-[200px] truncate">
                        {cite.document_title}
                      </span>
                      {cite.page ? (
                        <span className="text-[10px] text-slate-500">
                          p.{cite.page}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>

              {activeCitation && (
                <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-3 text-xs text-slate-700 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-slate-900">
                      [{activeCitation.index}] {activeCitation.document_title}
                    </span>
                    <span className="text-[11px] text-emerald-700 font-medium">
                      {activeCitation.source_name}
                      {activeCitation.page ? ` • Page ${activeCitation.page}` : ""}
                      {` • ${Math.round(activeCitation.score * 100)}% match`}
                    </span>
                  </div>
                  <p className="leading-relaxed text-slate-600">
                    “{activeCitation.snippet}”
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {!isStreaming &&
          isLatestAssistant &&
          message.follow_ups.length > 0 &&
          onSelectFollowUp && (
            <div className="space-y-1.5">
              <p className="flex items-center gap-1.5 px-1 text-[11px] font-medium text-slate-500">
                <Sparkles className="h-3 w-3 text-emerald-600" />
                Suggested follow-ups
              </p>
              <div className="flex flex-wrap gap-2">
                {message.follow_ups.map((question) => (
                  <button
                    key={question}
                    type="button"
                    disabled={disabledActions}
                    onClick={() => onSelectFollowUp(question)}
                    className={cn(
                      "rounded-full border border-emerald-200/80 bg-emerald-50/70 px-3 py-1.5 text-left text-xs font-medium text-emerald-900 transition-colors",
                      "hover:bg-emerald-100 hover:border-emerald-300 disabled:opacity-50 disabled:cursor-not-allowed"
                    )}
                  >
                    {question}
                  </button>
                ))}
              </div>
            </div>
          )}
      </div>
    </div>
  );
}
