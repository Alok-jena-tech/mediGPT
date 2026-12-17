"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createVoiceSession,
  deleteVoiceSession,
  fetchVoiceLanguages,
  fetchVoiceSessions,
  fetchVoiceTurns,
  submitVoiceTurn,
} from "@/apis/voice";
import { toast } from "@/hooks/use-professional-toast";
import { useAuthStore } from "@/store/authStore";

export const VOICE_LANGUAGES_KEY = ["voice-languages"] as const;
export const VOICE_SESSIONS_KEY = ["voice-sessions"] as const;
export const VOICE_TURNS_KEY = (sessionId: string) =>
  ["voice-turns", sessionId] as const;

export function useVoiceLanguagesQuery() {
  return useQuery({
    queryKey: VOICE_LANGUAGES_KEY,
    queryFn: fetchVoiceLanguages,
    staleTime: 60 * 60 * 1000,
  });
}

export function useVoiceSessionsQuery() {
  const accessToken = useAuthStore((s) => s.accessToken);
  return useQuery({
    queryKey: VOICE_SESSIONS_KEY,
    queryFn: fetchVoiceSessions,
    enabled: Boolean(accessToken),
  });
}

export function useVoiceTurnsQuery(sessionId?: string) {
  const accessToken = useAuthStore((s) => s.accessToken);
  return useQuery({
    queryKey: VOICE_TURNS_KEY(sessionId ?? ""),
    queryFn: () => fetchVoiceTurns(sessionId!),
    enabled: Boolean(accessToken) && Boolean(sessionId),
  });
}

export function useCreateVoiceSessionMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createVoiceSession,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: VOICE_SESSIONS_KEY });
    },
  });
}

export function useSubmitVoiceTurnMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: submitVoiceTurn,
    onSuccess: (turn) => {
      void queryClient.invalidateQueries({ queryKey: VOICE_SESSIONS_KEY });
      void queryClient.invalidateQueries({
        queryKey: VOICE_TURNS_KEY(turn.session_id),
      });
    },
  });
}

export function useDeleteVoiceSessionMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (sessionId: string) => deleteVoiceSession(sessionId),
    onSuccess: (_data, sessionId) => {
      queryClient.removeQueries({ queryKey: VOICE_TURNS_KEY(sessionId) });
      void queryClient.invalidateQueries({ queryKey: VOICE_SESSIONS_KEY });
      toast.success("Voice Session Deleted", "Audio recordings and transcript removed.");
    },
  });
}
