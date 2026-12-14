"use client";

import { useParams } from "next/navigation";
import { ChatWorkspace } from "@/components/custom/ai-query/ChatWorkspace";

export default function ConversationPage() {
  const params = useParams<{ id: string }>();
  const conversationId = typeof params?.id === "string" ? params.id : undefined;

  return <ChatWorkspace key={conversationId ?? "new"} conversationId={conversationId} />;
}
