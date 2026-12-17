"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import {
  ArrowUp,
  AudioLines,
  FileSearch,
  FileText,
  HeartPulse,
  Image as ImageIcon,
  Loader2,
  Pill,
  Plus,
  ShieldAlert,
  Stethoscope,
  X,
} from "lucide-react";
import {
  isImageAttachmentFile,
  streamChatMessage,
  streamChatMessageWithFile,
  streamChatMessageWithImage,
  streamRegenerateMessage,
} from "@/apis/chat";
import { ChatMessageBubble } from "@/components/custom/ai-query/ChatMessageBubble";
import { MedicalAILogo } from "@/components/custom/common/MedicalAILogo";
import { Button } from "@/components/ui/button";
import { useProfessionalToast } from "@/hooks/use-professional-toast";
import {
  CONVERSATIONS_KEY,
  MESSAGES_KEY,
  useConversationMessagesQuery,
  useConversationsQuery,
  useCreateConversationMutation,
} from "@/querys/useChatQueries";
import { useUIStore } from "@/store/uiStore";
import type { ChatMessage, StreamCallbacks } from "@/types/chat";

const STARTER_PROMPTS = [
  {
    icon: FileSearch,
    title: "Understand Lab Ranges",
    prompt: "Can you explain what HbA1c and fasting blood glucose levels measure?",
  },
  {
    icon: Stethoscope,
    title: "Prepare for a Doctor Visit",
    prompt:
      "I have been feeling unusually tired for two weeks. What questions should I ask my doctor?",
  },
  {
    icon: Pill,
    title: "Medication Precautions",
    prompt:
      "What general safety precautions should someone keep in mind before taking ibuprofen?",
  },
  {
    icon: HeartPulse,
    title: "Blood Pressure Basics",
    prompt:
      "What do systolic and diastolic blood pressure numbers mean, and how are readings measured accurately?",
  },
] as const;

interface ChatWorkspaceProps {
  conversationId?: string;
}

export function ChatWorkspace({ conversationId }: ChatWorkspaceProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { toast } = useProfessionalToast();

  const [createdConversationId, setCreatedConversationId] = useState<
    string | null
  >(null);
  const effectiveConversationId =
    conversationId ?? createdConversationId ?? undefined;

  const { data: conversations = [] } = useConversationsQuery();
  const {
    data: savedMessages = [],
    isLoading: loadingMessages,
    isError: loadError,
  } = useConversationMessagesQuery(effectiveConversationId);
  const createConversation = useCreateConversationMutation();

  const [input, setInput] = useState("");
  const [fileInputKey, setFileInputKey] = useState(0);
  const [attachMenuOpen, setAttachMenuOpen] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [pendingUserMessage, setPendingUserMessage] =
    useState<ChatMessage | null>(null);
  const [streamingMessage, setStreamingMessage] = useState<ChatMessage | null>(
    null
  );
  const [replacingMessageId, setReplacingMessageId] = useState<string | null>(
    null
  );

  const bottomRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const pdfInputRef = useRef<HTMLInputElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const attachMenuRef = useRef<HTMLDivElement | null>(null);

  const attachedFile = useUIStore((s) => s.pendingChatFile);
  const setAttachedFile = useUIStore((s) => s.setPendingChatFile);
  const sentChatImageUrls = useUIStore((s) => s.sentChatImageUrls);
  const rememberSentChatImage = useUIStore((s) => s.rememberSentChatImage);

  const attachedIsImage = useMemo(
    () => (attachedFile ? isImageAttachmentFile(attachedFile) : false),
    [attachedFile]
  );

  const imagePreviewUrl = useMemo(() => {
    if (
      !attachedFile ||
      !attachedIsImage ||
      typeof URL === "undefined" ||
      typeof URL.createObjectURL !== "function"
    ) {
      return null;
    }
    return URL.createObjectURL(attachedFile);
  }, [attachedFile, attachedIsImage]);

  useEffect(() => {
    if (!imagePreviewUrl) return;
    return () => {
      URL.revokeObjectURL(imagePreviewUrl);
    };
  }, [imagePreviewUrl]);

  useEffect(() => {
    if (attachedFile && !isStreaming) {
      textareaRef.current?.focus();
    }
  }, [attachedFile, isStreaming]);

  useEffect(() => {
    if (!attachMenuOpen) return;

    const handleOutsideClick = (event: MouseEvent) => {
      if (
        attachMenuRef.current &&
        !attachMenuRef.current.contains(event.target as Node)
      ) {
        setAttachMenuOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setAttachMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [attachMenuOpen]);

  const activeConversation = useMemo(
    () => conversations.find((c) => c.id === effectiveConversationId),
    [conversations, effectiveConversationId]
  );

  const displayedMessages = useMemo(() => {
    const filtered = replacingMessageId
      ? savedMessages.filter((m) => m.id !== replacingMessageId)
      : savedMessages;

    const seenIds = new Set(filtered.map((m) => m.id));
    const list = [...filtered];
    if (pendingUserMessage && !seenIds.has(pendingUserMessage.id)) {
      seenIds.add(pendingUserMessage.id);
      list.push(pendingUserMessage);
    }
    if (streamingMessage && !seenIds.has(streamingMessage.id)) {
      list.push(streamingMessage);
    }
    return list.map((m) =>
      m.role === "user" && !m.local_image_url
        ? {
            ...m,
            local_image_url:
              sentChatImageUrls[m.id] ?? sentChatImageUrls[m.content],
          }
        : m
    );
  }, [
    savedMessages,
    replacingMessageId,
    pendingUserMessage,
    streamingMessage,
    sentChatImageUrls,
  ]);

  const latestAssistantId = useMemo(() => {
    for (let i = displayedMessages.length - 1; i >= 0; i--) {
      if (displayedMessages[i].role === "assistant") {
        return displayedMessages[i].id;
      }
    }
    return null;
  }, [displayedMessages]);

  useEffect(() => {
    if (displayedMessages.length > 0) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [displayedMessages.length, streamingMessage?.content]);

  const resetStreamingState = () => {
    setIsStreaming(false);
    setPendingUserMessage(null);
    setStreamingMessage(null);
    setReplacingMessageId(null);
  };

  const handleSend = async (overrideText?: string) => {
    const fileToSend = overrideText ? null : attachedFile;
    const text = (overrideText ?? input).trim();
    if ((!text && !fileToSend) || isStreaming) return;

    const startedOnNewChatPage = !conversationId && !createdConversationId;
    let targetId = effectiveConversationId;

    setInput("");
    if (fileToSend) {
      setAttachedFile(null);
      setFileInputKey((k) => k + 1);
    }
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
    setIsStreaming(true);

    const fileIsImage = fileToSend ? isImageAttachmentFile(fileToSend) : false;
    const previewText = fileToSend
      ? fileIsImage
        ? `Attached image: ${fileToSend.name}\n\n${
            text ||
            "Please share safe, non-diagnostic observations about this medical image and what questions I should ask a doctor."
          }`
        : `Attached file: ${fileToSend.name}\n\n${
            text || "Please explain this attached medical document clearly."
          }`
      : text;

    const sentImageUrl =
      fileToSend &&
      fileIsImage &&
      typeof URL !== "undefined" &&
      typeof URL.createObjectURL === "function"
        ? URL.createObjectURL(fileToSend)
        : undefined;
    if (sentImageUrl) {
      rememberSentChatImage(previewText, sentImageUrl);
    }

    try {
      if (!targetId) {
        const created = await createConversation.mutateAsync(undefined);
        targetId = created.id;
        setCreatedConversationId(created.id);
      }

      const nowIso = new Date().toISOString();
      setPendingUserMessage({
        id: "temp-user-pending",
        conversation_id: targetId,
        role: "user",
        content: previewText,
        emergency_alert: false,
        follow_ups: [],
        local_image_url: sentImageUrl,
        model_used: null,
        created_at: nowIso,
      });

      setStreamingMessage({
        id: "temp-assistant-streaming",
        conversation_id: targetId,
        role: "assistant",
        content: "",
        emergency_alert: false,
        follow_ups: [],
        model_used: null,
        created_at: nowIso,
      });

      let streamFailed = false;
      const callbacks: StreamCallbacks = {
        onMeta: (meta) => {
          if (meta.user_message) {
            if (sentImageUrl) {
              rememberSentChatImage(meta.user_message.id, sentImageUrl);
            }
            setPendingUserMessage({
              ...meta.user_message,
              local_image_url: sentImageUrl,
            });
          }
          setStreamingMessage((prev) =>
            prev
              ? {
                  ...prev,
                  emergency_alert: Boolean(meta.emergency_alert),
                  citations: meta.citations ?? [],
                }
              : prev
          );
        },
        onToken: (token) => {
          setStreamingMessage((prev) =>
            prev ? { ...prev, content: prev.content + token } : prev
          );
        },
        onDone: async () => {
          await Promise.all([
            queryClient.invalidateQueries({ queryKey: CONVERSATIONS_KEY }),
            queryClient.invalidateQueries({ queryKey: MESSAGES_KEY(targetId!) }),
          ]);
        },
        onError: (errMsg) => {
          streamFailed = true;
          toast.error("AI Response Error", errMsg);
        },
      };

      if (fileToSend) {
        if (fileIsImage) {
          await streamChatMessageWithImage(targetId, fileToSend, text, callbacks);
        } else {
          await streamChatMessageWithFile(targetId, fileToSend, text, callbacks);
        }
      } else {
        await streamChatMessage(targetId, text, callbacks);
      }

      if (!streamFailed) {
        await queryClient.invalidateQueries({
          queryKey: MESSAGES_KEY(targetId),
        });
      }

      resetStreamingState();

      if (startedOnNewChatPage && targetId && !streamFailed) {
        router.replace(`/dashboard/chat/${targetId}`);
      }
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : "Failed to send message.";
      toast.error("Chat Error", msg);
      resetStreamingState();
      if (!overrideText) {
        setInput(text);
      }
    }
  };

  const handleRegenerate = async (messageId: string) => {
    if (!effectiveConversationId || isStreaming) return;

    setIsStreaming(true);
    setReplacingMessageId(messageId);
    setStreamingMessage({
      id: "temp-assistant-regenerate",
      conversation_id: effectiveConversationId,
      role: "assistant",
      content: "",
      emergency_alert: false,
      follow_ups: [],
      model_used: null,
      created_at: new Date().toISOString(),
    });

    try {
      await streamRegenerateMessage(messageId, {
        onMeta: (meta) => {
          setStreamingMessage((prev) =>
            prev
              ? {
                  ...prev,
                  emergency_alert: Boolean(meta.emergency_alert),
                  citations: meta.citations ?? [],
                }
              : prev
          );
        },
        onToken: (token) => {
          setStreamingMessage((prev) =>
            prev ? { ...prev, content: prev.content + token } : prev
          );
        },
        onDone: async () => {
          await Promise.all([
            queryClient.invalidateQueries({ queryKey: CONVERSATIONS_KEY }),
            queryClient.invalidateQueries({
              queryKey: MESSAGES_KEY(effectiveConversationId),
            }),
          ]);
        },
        onError: (errMsg) => {
          toast.error("Regenerate Failed", errMsg);
        },
      });
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : "Failed to regenerate reply.";
      toast.error("Regenerate Failed", msg);
    } finally {
      resetStreamingState();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void handleSend();
    }
  };

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    const el = e.target;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  };

  return (
    <div className="flex flex-1 h-full min-h-0 flex-col">
      {activeConversation && (
        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 bg-slate-50/60 px-4 py-2 sm:px-6">
          <h1 className="truncate text-xs font-medium text-slate-600">
            {activeConversation.title}
          </h1>
        </div>
      )}

      {/* Main scroll area */}
      <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
          {effectiveConversationId && loadingMessages && !streamingMessage ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-500">
              <Loader2 className="h-6 w-6 animate-spin text-emerald-600" />
              <p className="mt-2 text-sm">Loading conversation...</p>
            </div>
          ) : effectiveConversationId && loadError ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
              <p className="text-sm font-semibold text-red-900">
                Could not load this conversation
              </p>
              <p className="mt-1 text-xs text-red-700">
                It may have been deleted or belongs to another session.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() => router.push("/dashboard")}
              >
                Start a New Chat
              </Button>
            </div>
          ) : displayedMessages.length === 0 ? (
            <div className="flex flex-col items-center pt-6 sm:pt-12 text-center">
              <MedicalAILogo size="md" />
              <h2 className="mt-5 font-heading text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                How can I help with your health questions?
              </h2>
              <p className="mt-2 max-w-lg text-sm text-slate-600">
                Ask about symptoms, lab values, medications, or how to prepare
                for your next appointment. MediGPT gives educational information
                — not medical diagnoses or prescriptions.
              </p>

              <div className="mt-8 grid w-full gap-3 sm:grid-cols-2 text-left">
                {STARTER_PROMPTS.map(({ icon: Icon, title, prompt }) => (
                  <button
                    key={title}
                    type="button"
                    disabled={isStreaming}
                    onClick={() => void handleSend(prompt)}
                    className="group rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs transition-all hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-sm disabled:opacity-50"
                  >
                    <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
                      <Icon className="h-4 w-4 text-emerald-600" />
                      <span>{title}</span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600 group-hover:text-slate-800">
                      {prompt}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            displayedMessages.map((msg) => (
              <ChatMessageBubble
                key={msg.id}
                message={msg}
                isLatestAssistant={msg.id === latestAssistantId}
                isStreaming={isStreaming && msg.id === streamingMessage?.id}
                disabledActions={isStreaming}
                onRegenerate={(id) => void handleRegenerate(id)}
                onSelectFollowUp={(q) => void handleSend(q)}
              />
            ))
          )}

          <div ref={bottomRef} />
        </div>
      </div>

      {/* Bottom composer */}
      <div className="shrink-0 border-t border-slate-200/70 bg-gradient-to-t from-white via-white to-white/80 px-4 pb-4 pt-3 sm:px-6">
        <div className="mx-auto w-full max-w-3xl">
          <input
            key={`pdf-${fileInputKey}`}
            ref={pdfInputRef}
            type="file"
            accept=".pdf,.txt,.md"
            className="hidden"
            onChange={(e) => {
              const picked = e.target.files?.[0] ?? null;
              e.target.value = "";
              if (picked) {
                setAttachedFile(picked);
              }
            }}
          />
          <input
            key={`img-${fileInputKey}`}
            ref={imageInputRef}
            type="file"
            accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={(e) => {
              const picked = e.target.files?.[0] ?? null;
              e.target.value = "";
              if (picked) {
                setAttachedFile(picked);
              }
            }}
          />

          {attachedFile && (
            <div className="mb-2 flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-1.5 text-xs text-emerald-900">
              <div className="flex min-w-0 items-center gap-2.5">
                {imagePreviewUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={imagePreviewUrl}
                    alt={attachedFile.name}
                    className="h-9 w-9 shrink-0 rounded-lg border border-emerald-200 object-cover"
                  />
                ) : (
                  <FileText className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                )}
                <span className="truncate font-medium">{attachedFile.name}</span>
                <span className="shrink-0 text-[11px] text-emerald-700">
                  ({Math.max(1, Math.round(attachedFile.size / 1024))} KB)
                </span>
              </div>
              <button
                type="button"
                disabled={isStreaming}
                onClick={() => {
                  setAttachedFile(null);
                  setFileInputKey((k) => k + 1);
                }}
                aria-label="Remove attached file"
                className="rounded p-0.5 text-emerald-700 hover:bg-emerald-100"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          <div className="flex items-end gap-2 rounded-2xl border border-slate-300/90 bg-white p-2 shadow-sm focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/20">
            <div ref={attachMenuRef} className="relative shrink-0">
              {attachMenuOpen && (
                <div
                  role="menu"
                  aria-label="Attachment options"
                  className="absolute bottom-full left-0 z-30 mb-2.5 w-64 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-lg"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setAttachMenuOpen(false);
                      imageInputRef.current?.click();
                    }}
                    className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-slate-100"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                      <ImageIcon className="h-4 w-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-xs font-semibold text-slate-900">
                        Upload Medical Image
                      </span>
                      <span className="block text-[11px] text-slate-500">
                        .png, .jpg, .webp • Visual observations
                      </span>
                    </span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setAttachMenuOpen(false);
                      pdfInputRef.current?.click();
                    }}
                    className="mt-0.5 flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-slate-100"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                      <FileText className="h-4 w-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-xs font-semibold text-slate-900">
                        Upload Lab Report / PDF
                      </span>
                      <span className="block text-[11px] text-slate-500">
                        .pdf, .txt, .md • Explain lab results
                      </span>
                    </span>
                  </button>
                </div>
              )}

              <Button
                type="button"
                variant="ghost"
                size="icon"
                disabled={isStreaming}
                onClick={() => setAttachMenuOpen((open) => !open)}
                title="Add medical image or PDF report"
                aria-label="Add attachment"
                aria-expanded={attachMenuOpen}
                aria-haspopup="menu"
                className="h-9 w-9 rounded-xl text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              >
                <Plus
                  className={`h-4 w-4 transition-transform duration-150 ${
                    attachMenuOpen ? "rotate-45 text-emerald-600" : ""
                  }`}
                />
              </Button>
            </div>

            <textarea
              ref={textareaRef}
              rows={1}
              value={input}
              onChange={handleTextareaChange}
              onKeyDown={handleKeyDown}
              disabled={isStreaming}
              placeholder={
                attachedFile
                  ? attachedIsImage
                    ? "Ask about this medical image (or press Send for observations)..."
                    : "Ask a question about your attached file (or press Send)..."
                  : "Ask a medical question, attach a PDF, or upload an image..."
              }
              className="max-h-44 min-h-[40px] flex-1 resize-none bg-transparent px-1.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none disabled:opacity-60"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              disabled={isStreaming}
              onClick={() => router.push("/dashboard/voice")}
              title="Open Multilingual Voice Assistant"
              aria-label="Open Voice Assistant"
              className="h-9 w-9 shrink-0 rounded-xl bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
            >
              <AudioLines className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              size="icon"
              disabled={(!input.trim() && !attachedFile) || isStreaming}
              onClick={() => void handleSend()}
              aria-label="Send message"
              className="h-9 w-9 shrink-0 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400"
            >
              {isStreaming ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ArrowUp className="h-4 w-4" />
              )}
            </Button>
          </div>

          <p className="mt-2 flex items-center justify-center gap-1.5 text-center text-[11px] text-slate-400">
            <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-amber-500" />
            <span>
              MediGPT provides educational health information only and is not a
              substitute for professional medical advice.
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
