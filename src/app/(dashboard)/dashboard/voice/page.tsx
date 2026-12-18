"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  Globe,
  Loader2,
  Mic,
  MicOff,
  Plus,
  Send,
  Stethoscope,
  Trash2,
  Upload,
  Volume2,
  X,
} from "lucide-react";
import { AiQueryMarkdown } from "@/components/custom/ai-query/AiQueryMarkdown";
import { AuthenticatedAudioPlayer } from "@/components/custom/voice/AuthenticatedAudioPlayer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useProfessionalToast } from "@/hooks/use-professional-toast";
import { useConfirmation } from "@/hooks/useConfirmation";
import { cn } from "@/lib/utils";
import {
  useCreateVoiceSessionMutation,
  useDeleteVoiceSessionMutation,
  useSubmitVoiceTurnMutation,
  useVoiceLanguagesQuery,
  useVoiceSessionsQuery,
  useVoiceTurnsQuery,
} from "@/querys/useVoiceQueries";

const SILENCE_AUTO_SEND_MS = 2000;
const BASE_SPEECH_THRESHOLD = 18;
const MIN_SPEECH_FRAMES = 10;
const MIC_WARMUP_MS = 450;
const NOISE_CALIBRATION_END_MS = 850;
const MIN_AUDIO_BLOB_BYTES = 1500;

function formatDuration(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export default function VoiceAssistantPage() {
  const { toast } = useProfessionalToast();
  const { confirm } = useConfirmation();

  const { data: languages = [] } = useVoiceLanguagesQuery();
  const { data: sessions = [], isLoading: loadingSessions } =
    useVoiceSessionsQuery();
  const createSession = useCreateVoiceSessionMutation();
  const submitTurn = useSubmitVoiceTurnMutation();
  const deleteSession = useDeleteVoiceSessionMutation();

  const [explicitSessionId, setExplicitSessionId] = useState<string | null>(
    null
  );
  const activeSessionId = useMemo(() => {
    if (sessions.length === 0) return null;
    if (explicitSessionId && sessions.some((s) => s.id === explicitSessionId)) {
      return explicitSessionId;
    }
    return sessions[0].id;
  }, [sessions, explicitSessionId]);

  const { data: turns = [], isLoading: loadingTurns } = useVoiceTurnsQuery(
    activeSessionId ?? undefined
  );

  const [selectedLanguage, setSelectedLanguage] = useState("auto");
  const [autoPlayReply, setAutoPlayReply] = useState(true);
  const [handsFreeLoop, setHandsFreeLoop] = useState(true);
  const [liveAudioByTurnId, setLiveAudioByTurnId] = useState<
    Record<string, string>
  >({});
  const [latestCreatedTurnId, setLatestCreatedTurnId] = useState<string | null>(
    null
  );
  const [selectedCitationKey, setSelectedCitationKey] = useState<string | null>(
    null
  );

  // Browser audio capture & VAD silence auto-send state
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [audioLevel, setAudioLevel] = useState(0);
  const [speechDetected, setSpeechDetected] = useState(false);
  const [silenceCountdownSec, setSilenceCountdownSec] = useState<number | null>(
    null
  );

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const shouldSendOnStopRef = useRef(true);
  const hasSpokenRef = useRef(false);
  const speechFrameCountRef = useRef(0);
  const lastSpeechAtRef = useRef(0);
  const autoStoppingRef = useRef(false);
  const handsFreeActiveRef = useRef(false);
  const startRecordingRef = useRef<() => Promise<void>>(async () => { });
  const uploadInputRef = useRef<HTMLInputElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const cleanupRecordingResources = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => { });
      audioCtxRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setAudioLevel(0);
    setSpeechDetected(false);
    setSilenceCountdownSec(null);
  }, []);

  useEffect(() => {
    return () => {
      handsFreeActiveRef.current = false;
      shouldSendOnStopRef.current = false;
      if (recorderRef.current && recorderRef.current.state !== "inactive") {
        recorderRef.current.stop();
      }
      cleanupRecordingResources();
    };
  }, [cleanupRecordingResources]);

  useEffect(() => {
    if (turns.length > 0) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [turns.length, submitTurn.isPending]);

  const languageLabelMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const lang of languages) {
      map[lang.code] = lang.label;
    }
    return map;
  }, [languages]);

  const sendAudioBlob = useCallback(
    async (audio: Blob | File, filename?: string) => {
      try {
        let targetSessionId = activeSessionId;
        if (!targetSessionId) {
          const created = await createSession.mutateAsync({
            preferred_language: selectedLanguage,
          });
          targetSessionId = created.id;
          setExplicitSessionId(created.id);
        }

        const turn = await submitTurn.mutateAsync({
          sessionId: targetSessionId,
          audio,
          filename,
          language: selectedLanguage,
        });
        if (turn.assistant_audio_b64) {
          const b64 = turn.assistant_audio_b64;
          setLiveAudioByTurnId((prev) => ({ ...prev, [turn.id]: b64 }));
        }
        if (turn.should_end_session) {
          handsFreeActiveRef.current = false;
          toast.info(
            "Voice Conversation Ended",
            "Microphone paused as requested. Tap the mic anytime to resume."
          );
        }
        setLatestCreatedTurnId(turn.id);
      } catch {
        handsFreeActiveRef.current = false;
        // Axios response interceptor already displays API/network error toasts
      }
    },
    [activeSessionId, createSession, selectedLanguage, submitTurn, toast]
  );

  const handleStartRecording = useCallback(async () => {
    if (isRecording || submitTurn.isPending) return;
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices ||
      typeof MediaRecorder === "undefined"
    ) {
      toast.error(
        "Microphone Unsupported",
        "Your browser does not support audio recording. Try uploading an audio file instead."
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      shouldSendOnStopRef.current = true;
      hasSpokenRef.current = false;
      speechFrameCountRef.current = 0;
      autoStoppingRef.current = false;
      lastSpeechAtRef.current = Date.now();
      handsFreeActiveRef.current = handsFreeLoop;

      const preferredMime = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : MediaRecorder.isTypeSupported("audio/webm")
          ? "audio/webm"
          : "";

      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      // Runs whenever recorder.stop() is called (by 3s silence, Send Now, Stop, or leaving the page):
      recorder.onstop = () => {
        const sendNow = shouldSendOnStopRef.current;
        const mimeType = recorder.mimeType || "audio/webm";
        const blob = new Blob(chunksRef.current, { type: mimeType });
        chunksRef.current = [];
        cleanupRecordingResources();
        setIsRecording(false);
        setRecordingSeconds(0);

        if (sendNow && blob.size >= MIN_AUDIO_BLOB_BYTES) {
          const ext = mimeType.includes("mp4") ? "m4a" : "webm";
          void sendAudioBlob(blob, `voice_query.${ext}`);
        } else if (sendNow && blob.size > 0) {
          handsFreeActiveRef.current = false;
          toast.info(
            "No Speech Detected",
            "Recording was too short. Please speak clearly and try again."
          );
        }
      };

      // Live audio level meter + 3-second silence auto-send (VAD)
      // So without L246–299, there would be no volume bar and no 3-second automatic send — you would have to click Send Now manually every time.

      try {
        const AudioCtx = window.AudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          const source = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 256;
          source.connect(analyser);
          audioCtxRef.current = ctx;

          const dataArray = new Uint8Array(analyser.frequencyBinCount);
          const startedAt = Date.now();
          let noiseSum = 0;
          let noiseCount = 0;
          let dynamicThreshold = BASE_SPEECH_THRESHOLD;

          const updateMeter = () => {
            analyser.getByteFrequencyData(dataArray);
            // Focus on human speech frequencies (skip low-frequency fan/AC rumble in bins 0..1)
            const voiceStart = 2;
            const voiceEnd = Math.min(36, dataArray.length);
            let sum = 0;
            for (let i = voiceStart; i < voiceEnd; i++) {
              sum += dataArray[i];
            }
            const avg = sum / Math.max(1, voiceEnd - voiceStart);
            const level = Math.min(100, Math.round((avg / 128) * 100));
            setAudioLevel(level);

            const now = Date.now();
            const elapsedMs = now - startedAt;

            // Ignore initial mic-open pop, then calibrate ambient room noise floor
            if (elapsedMs < MIC_WARMUP_MS) {
              speechFrameCountRef.current = 0;
              rafRef.current = requestAnimationFrame(updateMeter);
              return;
            }
            if (elapsedMs < NOISE_CALIBRATION_END_MS && !hasSpokenRef.current) {
              noiseSum += level;
              noiseCount += 1;
              const ambientAvg = noiseSum / noiseCount;
              dynamicThreshold = Math.min(
                45,
                Math.max(BASE_SPEECH_THRESHOLD, Math.round(ambientAvg + 10))
              );
            }

            if (level >= dynamicThreshold) {
              speechFrameCountRef.current += 1;
              if (!hasSpokenRef.current && speechFrameCountRef.current >= MIN_SPEECH_FRAMES) {
                hasSpokenRef.current = true;
                setSpeechDetected(true);
              }
              lastSpeechAtRef.current = now;
              setSilenceCountdownSec(null);
            } else if (!hasSpokenRef.current) {
              speechFrameCountRef.current = Math.max(
                0,
                speechFrameCountRef.current - 1
              );
            } else if (hasSpokenRef.current && !autoStoppingRef.current) {
              const silentMs = now - lastSpeechAtRef.current;
              if (silentMs >= SILENCE_AUTO_SEND_MS) {
                autoStoppingRef.current = true;
                shouldSendOnStopRef.current = true;
                if (recorder.state !== "inactive") {
                  recorder.stop();
                }
                return;
              }
              if (silentMs >= 700) {
                const remaining = Math.ceil(
                  (SILENCE_AUTO_SEND_MS - silentMs) / 1000
                );
                setSilenceCountdownSec(remaining);
              }
            }

            rafRef.current = requestAnimationFrame(updateMeter);
          };
          updateMeter();
        }
      } catch {
        // Metering/VAD fallback: manual Send Now button remains available
      }

      recorderRef.current = recorder;
      recorder.start(250);
      setIsRecording(true);
      setRecordingSeconds(0);
      timerRef.current = setInterval(() => {
        setRecordingSeconds((s) => s + 1);
      }, 1000);
    } catch {
      handsFreeActiveRef.current = false;
      cleanupRecordingResources();
      toast.error(
        "Microphone Access Denied",
        "Please allow microphone permission in your browser to record voice questions."
      );
    }
  }, [
    cleanupRecordingResources,
    handsFreeLoop,
    isRecording,
    sendAudioBlob,
    submitTurn.isPending,
    toast,
  ]);

  useEffect(() => {
    startRecordingRef.current = handleStartRecording;
  }, [handleStartRecording]);

  const handleStopAndSend = () => {
    if (!recorderRef.current || recorderRef.current.state === "inactive") return;
    shouldSendOnStopRef.current = true;
    recorderRef.current.stop();
  };

  const handleCancelRecording = () => {
    handsFreeActiveRef.current = false;
    if (!recorderRef.current || recorderRef.current.state === "inactive") return;
    shouldSendOnStopRef.current = false;
    recorderRef.current.stop();
  };

  const handleAssistantAudioEnded = useCallback(
    (turnId: string) => {
      if (
        turnId === latestCreatedTurnId &&
        handsFreeLoop &&
        handsFreeActiveRef.current &&
        !isRecording &&
        !submitTurn.isPending
      ) {
        void startRecordingRef.current();
      }
    },
    [handsFreeLoop, isRecording, latestCreatedTurnId, submitTurn.isPending]
  );

  const handleNewSession = async () => {
    handsFreeActiveRef.current = false;
    const created = await createSession.mutateAsync({
      preferred_language: selectedLanguage,
    });
    setExplicitSessionId(created.id);
    setLatestCreatedTurnId(null);
  };

  const handleDeleteSession = (id: string, title: string) => {
    confirm({
      title: `Delete "${title}"?`,
      message:
        "This permanently removes this voice consultation and its stored audio recordings.",
      confirmText: "Delete Session",
      onConfirm: async () => {
        await deleteSession.mutateAsync(id);
        if (explicitSessionId === id) {
          setExplicitSessionId(null);
        }
      },
    });
  };

  return (
    <div className="flex flex-1 h-full min-h-0 flex-col lg:flex-row bg-slate-50/50">
      {/* Left History Sidebar */}
      <aside className="w-full shrink-0 border-b border-slate-200/80 bg-white lg:w-72 lg:border-b-0 lg:border-r flex flex-col">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
          <div className="flex items-center gap-2">
            <Mic className="h-4 w-4 text-emerald-600" />
            <h2 className="text-sm font-semibold text-slate-900">
              Voice History
            </h2>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void handleNewSession()}
            disabled={createSession.isPending}
            className="h-7 gap-1 px-2 text-xs"
          >
            <Plus className="h-3.5 w-3.5 text-emerald-600" />
            New
          </Button>
        </div>

        <div className="max-h-44 overflow-y-auto p-2.5 space-y-1.5 lg:max-h-none lg:flex-1">
          {loadingSessions ? (
            <div className="flex items-center gap-2 p-3 text-xs text-slate-500">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Loading voice sessions...
            </div>
          ) : sessions.length === 0 ? (
            <p className="p-3 text-xs text-slate-500">
              No voice consultations yet. Tap the microphone below to start.
            </p>
          ) : (
            sessions.map((sess) => {
              const isSelected = activeSessionId === sess.id;
              return (
                <div
                  key={sess.id}
                  onClick={() => {
                    handsFreeActiveRef.current = false;
                    setExplicitSessionId(sess.id);
                  }}
                  className={cn(
                    "group flex cursor-pointer items-start justify-between gap-2 rounded-xl border p-2.5 transition-colors",
                    isSelected
                      ? "border-emerald-400 bg-emerald-50/60"
                      : "border-slate-200/80 bg-white hover:border-slate-300"
                  )}
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-slate-900">
                      {sess.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      {languageLabelMap[sess.preferred_language] ||
                        sess.preferred_language.toUpperCase()}{" "}
                      • {sess.turn_count} turn{sess.turn_count === 1 ? "" : "s"}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="Delete voice session"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteSession(sess.id, sess.title);
                    }}
                    className="rounded p-1 text-slate-400 opacity-70 hover:bg-white hover:text-red-600 group-hover:opacity-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </aside>

      {/* Main Voice Chat Area */}
      <div className="flex flex-1 flex-col min-w-0 min-h-0 bg-white">
        {/* Top Controls Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-4 py-2.5 sm:px-6">
          <div>
            <h1 className="text-sm font-semibold text-slate-900">
              Multilingual Medical Voice Assistant
            </h1>
            <p className="text-[11px] text-slate-500">
              Speak naturally in any language — auto-sends 2s after you pause, detects language, and replies by voice.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-1.5 text-xs text-slate-600">
              <Globe className="h-3.5 w-3.5 text-emerald-600" />
              <select
                aria-label="Voice language"
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              >
                {(languages.length > 0
                  ? languages
                  : [
                    {
                      code: "auto",
                      label: "Auto-detect",
                      native_name: "Any language",
                      tts_voice: "",
                    },
                  ]
                ).map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.label}
                    {lang.code !== "auto" ? ` (${lang.native_name})` : ""}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={() => {
                setHandsFreeLoop((v) => {
                  const next = !v;
                  if (!next) handsFreeActiveRef.current = false;
                  return next;
                });
              }}
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors",
                handsFreeLoop
                  ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                  : "border-slate-200 bg-white text-slate-600"
              )}
            >
              {handsFreeLoop ? (
                <Mic className="h-3.5 w-3.5" />
              ) : (
                <MicOff className="h-3.5 w-3.5" />
              )}
              Hands-free: {handsFreeLoop ? "ON" : "OFF"}
            </button>

            <button
              type="button"
              onClick={() => setAutoPlayReply((v) => !v)}
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors",
                autoPlayReply
                  ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                  : "border-slate-200 bg-white text-slate-600"
              )}
            >
              <Volume2 className="h-3.5 w-3.5" />
              Auto-play: {autoPlayReply ? "ON" : "OFF"}
            </button>
          </div>
        </div>

        {/* Voice Conversation History */}
        <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
          <div className="mx-auto max-w-3xl space-y-6">
            {loadingTurns ? (
              <div className="flex items-center justify-center py-20 text-sm text-slate-500">
                <Loader2 className="mr-2 h-5 w-5 animate-spin text-emerald-600" />
                Loading voice consultation...
              </div>
            ) : turns.length === 0 && !submitTurn.isPending ? (
              <Card className="border-slate-200/80 bg-slate-50/50 shadow-xs">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Mic className="h-5 w-5 text-emerald-600" />
                    Live Hands-Free Voice Conversation
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-xs sm:text-sm text-slate-600">
                  <p>
                    Tap <strong>Start Voice Conversation</strong> and speak in
                    any language (English, Hindi, Gujarati, Spanish, Arabic, and
                    more) — no manual language selection needed.
                  </p>
                  <p className="text-xs text-slate-500">
                    When you pause for <strong>2 seconds</strong>, your
                    question sends automatically, MediGPT replies in your
                    language with voice audio, and listens again automatically.
                  </p>
                </CardContent>
              </Card>
            ) : (
              turns.map((turn) => (
                <div key={turn.id} className="space-y-4">
                  {/* Patient Voice Bubble */}
                  <div className="flex justify-end">
                    <div className="max-w-[85%] sm:max-w-[75%] space-y-2 rounded-2xl rounded-br-sm bg-gradient-to-br from-emerald-600 to-teal-600 px-4 py-3 text-sm text-white shadow-xs">
                      <div className="flex items-center justify-between gap-2 text-[11px] text-emerald-100">
                        <span className="font-semibold uppercase">
                          Detected:{" "}
                          {languageLabelMap[turn.detected_language] ||
                            turn.detected_language}
                        </span>
                      </div>
                      <p className="whitespace-pre-wrap leading-relaxed">
                        {turn.transcript}
                      </p>
                      <AuthenticatedAudioPlayer
                        audioUrl={turn.user_audio_url}
                        label="Your recording"
                        dark
                      />
                    </div>
                  </div>

                  {/* Assistant Voice + Markdown Bubble */}
                  <div className="flex items-start gap-3">
                    <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-emerald-200/80 bg-emerald-100 text-emerald-700">
                      <Stethoscope className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1 space-y-3 rounded-2xl rounded-tl-sm border border-slate-200/80 bg-white px-4 py-3.5 shadow-xs">
                      {turn.emergency_alert && (
                        <div
                          role="alert"
                          className="medical-alert flex items-start gap-2 rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-900"
                        >
                          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                          <span>
                            Potential emergency symptoms mentioned. Please seek
                            immediate in-person emergency care.
                          </span>
                        </div>
                      )}

                      <AiQueryMarkdown content={turn.assistant_text} />

                      <div className="border-t border-slate-100 pt-2.5 space-y-2">
                        <AuthenticatedAudioPlayer
                          audioUrl={turn.assistant_audio_url}
                          inlineAudioDataUrl={
                            liveAudioByTurnId[turn.id] ||
                            turn.assistant_audio_b64
                          }
                          fallbackText={turn.assistant_text}
                          languageCode={turn.detected_language}
                          autoPlay={
                            autoPlayReply && turn.id === latestCreatedTurnId
                          }
                          onEnded={() => handleAssistantAudioEnded(turn.id)}
                          label="AI voice reply"
                        />

                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                          {turn.tts_voice && (
                            <Badge variant="outline" className="text-[10px]">
                              Voice: {turn.tts_voice}
                            </Badge>
                          )}
                          {turn.model_used && <span>{turn.model_used}</span>}
                        </div>
                      </div>

                      {turn.citations.length > 0 && (
                        <div className="border-t border-slate-100 pt-2.5 space-y-2">
                          <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                            <BookOpen className="h-3.5 w-3.5 text-emerald-600" />
                            Sources Cited ({turn.citations.length})
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {turn.citations.map((cite) => {
                              const key = `${turn.id}-${cite.index}`;
                              const open = selectedCitationKey === key;
                              return (
                                <button
                                  key={key}
                                  type="button"
                                  onClick={() =>
                                    setSelectedCitationKey(open ? null : key)
                                  }
                                  className={cn(
                                    "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs transition-colors",
                                    open
                                      ? "border-emerald-400 bg-emerald-50 text-emerald-900"
                                      : "border-slate-200 bg-slate-50 text-slate-700 hover:border-emerald-300"
                                  )}
                                >
                                  <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded bg-emerald-600 px-1 text-[10px] font-bold text-white">
                                    {cite.index}
                                  </span>
                                  <span className="max-w-[180px] truncate">
                                    {cite.document_title}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                          {turn.citations.map((cite) => {
                            const key = `${turn.id}-${cite.index}`;
                            if (selectedCitationKey !== key) return null;
                            return (
                              <div
                                key={`${key}-panel`}
                                className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-2.5 text-xs text-slate-700"
                              >
                                <p className="font-semibold text-slate-900">
                                  [{cite.index}] {cite.document_title}
                                </p>
                                <p className="mt-1 text-slate-600">
                                  “{cite.snippet}”
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}

            {submitTurn.isPending && (
              <div className="flex items-center justify-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 text-xs font-medium text-emerald-800">
                <Loader2 className="h-4 w-4 animate-spin text-emerald-600" />
                Detecting language, generating reply &amp; voice audio...
              </div>
            )}

            <div ref={bottomRef} />
          </div>
        </div>

        {/* Bottom Audio Capture Bar */}
        <div className="shrink-0 border-t border-slate-200/80 bg-white px-4 py-3.5 sm:px-6">
          <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3">
            <input
              ref={uploadInputRef}
              type="file"
              accept=".webm,.wav,.mp3,.m4a,.ogg,.flac,audio/*"
              className="hidden"
              onChange={(e) => {
                const picked = e.target.files?.[0];
                e.target.value = "";
                if (picked) {
                  handsFreeActiveRef.current = false;
                  void sendAudioBlob(picked, picked.name);
                }
              }}
            />

            {isRecording ? (
              <div className="flex flex-1 items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/60 px-4 py-2.5">
                <div className="flex items-center gap-3">
                  <span className="h-3 w-3 animate-ping rounded-full bg-emerald-600" />
                  <div>
                    <p className="text-xs font-semibold text-slate-900">
                      {silenceCountdownSec !== null
                        ? `Pause detected — sending in ${silenceCountdownSec}s...`
                        : speechDetected
                          ? `Listening... ${formatDuration(recordingSeconds)} (auto-sends 2s after pause)`
                          : `Waiting for speech... ${formatDuration(recordingSeconds)}`}
                    </p>
                    <div className="mt-1 h-1.5 w-40 overflow-hidden rounded-full bg-emerald-200">
                      <div
                        className="h-full bg-emerald-600 transition-all duration-75"
                        style={{ width: `${Math.max(8, audioLevel)}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleCancelRecording}
                    className="gap-1 bg-white text-slate-600"
                  >
                    <X className="h-3.5 w-3.5" />
                    Stop
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={handleStopAndSend}
                    className="gap-1.5 bg-emerald-600 text-white hover:bg-emerald-700"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Send Now
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex flex-1 flex-wrap items-center justify-between gap-3">
                <Button
                  type="button"
                  disabled={submitTurn.isPending}
                  onClick={() => void handleStartRecording()}
                  className="h-11 flex-1 gap-2 rounded-2xl bg-emerald-600 text-sm font-semibold text-white hover:bg-emerald-700"
                >
                  <Mic className="h-4 w-4" />
                  {turns.length > 0
                    ? "Tap to Speak (Auto-sends after 2s pause)"
                    : "Start Voice Conversation"}
                </Button>

                {/* <Button
                  type="button"
                  variant="outline"
                  disabled={submitTurn.isPending}
                  onClick={() => uploadInputRef.current?.click()}
                  className="h-11 gap-1.5 rounded-2xl px-4 text-xs font-medium"
                >
                  <Upload className="h-4 w-4 text-emerald-600" />
                  Upload Audio
                </Button> */}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
