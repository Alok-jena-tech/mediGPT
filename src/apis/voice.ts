import apiClient from "@/constants/endpoints/apiClient";
import { ENDPOINTS } from "@/constants/endpoints/endpoints";
import type { VoiceLanguage, VoiceSession, VoiceTurn } from "@/types/voice";

export async function fetchVoiceLanguages(): Promise<VoiceLanguage[]> {
  const res = await apiClient.get<VoiceLanguage[]>(ENDPOINTS.VOICE.LANGUAGES);
  return res.data;
}

export async function fetchVoiceSessions(): Promise<VoiceSession[]> {
  const res = await apiClient.get<VoiceSession[]>(ENDPOINTS.VOICE.SESSIONS);
  return res.data;
}

export async function createVoiceSession(params?: {
  title?: string;
  preferred_language?: string;
}): Promise<VoiceSession> {
  const res = await apiClient.post<VoiceSession>(ENDPOINTS.VOICE.SESSIONS, {
    title: params?.title ?? null,
    preferred_language: params?.preferred_language ?? "auto",
  });
  return res.data;
}

export async function fetchVoiceTurns(sessionId: string): Promise<VoiceTurn[]> {
  const res = await apiClient.get<VoiceTurn[]>(
    ENDPOINTS.VOICE.TURNS(sessionId)
  );
  return res.data;
}

export async function submitVoiceTurn(params: {
  sessionId: string;
  audio: Blob | File;
  filename?: string;
  language?: string;
}): Promise<VoiceTurn> {
  const form = new FormData();
  const fileObj =
    params.audio instanceof File
      ? params.audio
      : new File([params.audio], params.filename || "recording.webm", {
          type: params.audio.type || "audio/webm",
        });
  form.append("audio", fileObj);
  form.append("language", params.language || "auto");

  const res = await apiClient.post<VoiceTurn>(
    ENDPOINTS.VOICE.TURNS(params.sessionId),
    form,
    {
      headers: { "Content-Type": "multipart/form-data" },
      timeout: 60_000,
    }
  );
  return res.data;
}

export async function deleteVoiceSession(sessionId: string): Promise<void> {
  await apiClient.delete(ENDPOINTS.VOICE.SESSION(sessionId));
}

export async function fetchProtectedAudioBlobUrl(
  audioUrl: string
): Promise<string> {
  if (/^https?:\/\//i.test(audioUrl)) {
    return audioUrl;
  }
  const res = await apiClient.get<Blob>(audioUrl, { responseType: "blob" });
  return URL.createObjectURL(res.data);
}
