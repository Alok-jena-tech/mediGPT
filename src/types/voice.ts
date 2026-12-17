import type { Citation } from "@/types/chat";

export interface VoiceLanguage {
  code: string;
  label: string;
  native_name: string;
  tts_voice: string;
}

export interface VoiceSession {
  id: string;
  title: string;
  preferred_language: string;
  turn_count: number;
  created_at: string;
  updated_at: string;
}

export interface VoiceTurn {
  id: string;
  session_id: string;
  detected_language: string;
  transcript: string;
  assistant_text: string;
  user_audio_url: string | null;
  assistant_audio_url: string | null;
  assistant_audio_b64?: string | null;
  storage_backend: string;
  citations: Citation[];
  emergency_alert: boolean;
  should_end_session?: boolean;
  model_used: string | null;
  tts_voice: string | null;
  created_at: string;
}
