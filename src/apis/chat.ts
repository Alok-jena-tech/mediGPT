import apiClient from "@/constants/endpoints/apiClient";
import { ENDPOINTS } from "@/constants/endpoints/endpoints";
import { useAuthStore } from "@/store/authStore";
import type { ChatMessage, Conversation, StreamCallbacks } from "@/types/chat";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000/api/v1";

export async function fetchConversations(): Promise<Conversation[]> {
  const res = await apiClient.get<Conversation[]>(ENDPOINTS.CHAT.CONVERSATIONS);
  return res.data;
}

export async function createConversation(title?: string): Promise<Conversation> {
  const res = await apiClient.post<Conversation>(ENDPOINTS.CHAT.CONVERSATIONS, {
    title: title ?? null,
  });
  return res.data;
}

export async function renameConversation(
  id: string,
  title: string
): Promise<Conversation> {
  const res = await apiClient.patch<Conversation>(ENDPOINTS.CHAT.CONVERSATION(id), {
    title,
  });
  return res.data;
}

export async function deleteConversation(id: string): Promise<void> {
  await apiClient.delete(ENDPOINTS.CHAT.CONVERSATION(id));
}

export async function fetchConversationMessages(
  conversationId: string
): Promise<ChatMessage[]> {
  const res = await apiClient.get<ChatMessage[]>(
    ENDPOINTS.CHAT.MESSAGES(conversationId)
  );
  return res.data;
}

export function parseSSEBlock(block: string): {
  event: string;
  data: Record<string, unknown>;
} | null {
  let event = "message";
  let dataLine = "";

  for (const line of block.split("\n")) {
    const trimmed = line.trim();
    if (trimmed.startsWith("event:")) {
      event = trimmed.slice(6).trim();
    } else if (trimmed.startsWith("data:")) {
      dataLine += trimmed.slice(5).trim();
    }
  }

  if (!dataLine) return null;
  try {
    return { event, data: JSON.parse(dataLine) as Record<string, unknown> };
  } catch {
    return null;
  }
}

async function consumeSSEEndpoint(
  url: string,
  body: unknown,
  callbacks: StreamCallbacks
): Promise<void> {
  const token = useAuthStore.getState().accessToken;
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
  const response = await fetch(`${API_BASE_URL}${url}`, {
    method: "POST",
    headers: {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: isFormData ? body : JSON.stringify(body),
  });

  if (!response.ok || !response.body) {
    let errorMsg = "Unable to stream AI response.";
    try {
      const errJson = (await response.json()) as { detail?: string };
      if (errJson.detail) errorMsg = errJson.detail;
    } catch {
      // keep default message
    }
    callbacks.onError?.(errorMsg);
    return;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const parts = buffer.split("\n\n");
    buffer = parts.pop() ?? "";

    for (const part of parts) {
      const parsed = parseSSEBlock(part);
      if (!parsed) continue;

      if (parsed.event === "meta") {
        callbacks.onMeta?.(
          parsed.data as Parameters<NonNullable<StreamCallbacks["onMeta"]>>[0]
        );
      } else if (parsed.event === "token") {
        const tokenText = parsed.data.token;
        if (typeof tokenText === "string") {
          callbacks.onToken?.(tokenText);
        }
      } else if (parsed.event === "done") {
        await callbacks.onDone?.(
          parsed.data as Parameters<NonNullable<StreamCallbacks["onDone"]>>[0]
        );
      } else if (parsed.event === "error") {
        const msg = parsed.data.message;
        callbacks.onError?.(
          typeof msg === "string" ? msg : "Streaming failed."
        );
      }
    }
  }
}

export async function streamChatMessage(
  conversationId: string,
  content: string,
  callbacks: StreamCallbacks
): Promise<void> {
  await consumeSSEEndpoint(
    ENDPOINTS.CHAT.STREAM(conversationId),
    { content },
    callbacks
  );
}

const IMAGE_EXTENSION_RE = /\.(png|jpe?g|webp)$/i;

export function isImageAttachmentFile(file: {
  name: string;
  type?: string;
}): boolean {
  if (file.type && file.type.startsWith("image/")) {
    return ["image/png", "image/jpeg", "image/webp"].includes(
      file.type.toLowerCase()
    );
  }
  return IMAGE_EXTENSION_RE.test(file.name);
}

async function streamMultipartAttachment(
  url: string,
  file: File,
  content: string,
  callbacks: StreamCallbacks
): Promise<void> {
  const form = new FormData();
  form.append("file", file);
  form.append("content", content);
  await consumeSSEEndpoint(url, form, callbacks);
}

export async function streamChatMessageWithFile(
  conversationId: string,
  file: File,
  content: string,
  callbacks: StreamCallbacks
): Promise<void> {
  await streamMultipartAttachment(
    ENDPOINTS.CHAT.STREAM_FILE(conversationId),
    file,
    content,
    callbacks
  );
}

export async function streamChatMessageWithImage(
  conversationId: string,
  file: File,
  content: string,
  callbacks: StreamCallbacks
): Promise<void> {
  await streamMultipartAttachment(
    ENDPOINTS.CHAT.STREAM_IMAGE(conversationId),
    file,
    content,
    callbacks
  );
}

export async function streamRegenerateMessage(
  messageId: string,
  callbacks: StreamCallbacks
): Promise<void> {
  await consumeSSEEndpoint(ENDPOINTS.CHAT.REGENERATE(messageId), {}, callbacks);
}
