export interface Conversation {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

export interface Citation {
  index: number;
  document_id?: string | null;
  document_title: string;
  source_name: string;
  category?: string | null;
  page?: number | null;
  score: number;
  snippet: string;
}

export interface ChatMessage {
  id: string;
  conversation_id: string;
  role: "user" | "assistant";
  content: string;
  emergency_alert: boolean;
  follow_ups: string[];
  citations?: Citation[];
  local_image_url?: string;
  model_used: string | null;
  created_at: string;
}

export interface StreamCallbacks {
  onMeta?: (data: {
    emergency_alert: boolean;
    emergency_message: string | null;
    user_message?: ChatMessage;
    replaced_message_id?: string;
    conversation_title?: string;
    citations?: Citation[];
  }) => void;
  onToken?: (token: string) => void;
  onDone?: (data: {
    message: ChatMessage;
    conversation_title: string;
  }) => void | Promise<void>;
  onError?: (message: string) => void;
}
