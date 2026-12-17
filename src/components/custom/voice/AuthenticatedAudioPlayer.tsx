"use client";

import React, { useEffect, useRef, useState } from "react";
import { Loader2, Volume2, VolumeX } from "lucide-react";
import { fetchProtectedAudioBlobUrl } from "@/apis/voice";

interface AuthenticatedAudioPlayerProps {
  audioUrl: string | null;
  inlineAudioDataUrl?: string | null;
  fallbackText?: string;
  languageCode?: string;
  autoPlay?: boolean;
  onEnded?: () => void;
  label?: string;
  dark?: boolean;
}

export function AuthenticatedAudioPlayer({
  audioUrl,
  inlineAudioDataUrl,
  fallbackText,
  languageCode = "en",
  autoPlay = false,
  onEnded,
  label = "Voice Audio",
  dark = false,
}: AuthenticatedAudioPlayerProps) {
  const [fetchedSrc, setFetchedSrc] = useState<string | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [speakingFallback, setSpeakingFallback] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const autoPlayedForSrcRef = useRef<string | null>(null);

  const resolvedSrc = inlineAudioDataUrl || fetchedSrc;

  useEffect(() => {
    if (inlineAudioDataUrl || !audioUrl) return;

    let cancelled = false;
    let createdObjectUrl: string | null = null;

    fetchProtectedAudioBlobUrl(audioUrl)
      .then((src) => {
        if (cancelled) {
          if (src.startsWith("blob:")) URL.revokeObjectURL(src);
          return;
        }
        if (src.startsWith("blob:")) {
          createdObjectUrl = src;
        }
        setLoadError(false);
        setFetchedSrc(src);
      })
      .catch(() => {
        if (!cancelled) {
          setLoadError(true);
        }
      });

    return () => {
      cancelled = true;
      if (createdObjectUrl) {
        URL.revokeObjectURL(createdObjectUrl);
      }
    };
  }, [audioUrl, inlineAudioDataUrl]);

  useEffect(() => {
    if (
      autoPlay &&
      resolvedSrc &&
      audioRef.current &&
      autoPlayedForSrcRef.current !== resolvedSrc
    ) {
      autoPlayedForSrcRef.current = resolvedSrc;
      void audioRef.current.play().catch(() => {
        // Ignore browser autoplay block if user hasn't interacted yet
      });
    }
  }, [autoPlay, resolvedSrc]);

  const handleBrowserSpeak = () => {
    if (
      !fallbackText ||
      typeof window === "undefined" ||
      !("speechSynthesis" in window)
    ) {
      return;
    }
    if (speakingFallback) {
      window.speechSynthesis.cancel();
      setSpeakingFallback(false);
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(fallbackText);
    utter.lang = languageCode;
    utter.onend = () => {
      setSpeakingFallback(false);
      onEnded?.();
    };
    utter.onerror = () => setSpeakingFallback(false);
    setSpeakingFallback(true);
    window.speechSynthesis.speak(utter);
  };

  if ((!inlineAudioDataUrl && !audioUrl) || (loadError && !inlineAudioDataUrl)) {
    if (!fallbackText) return null;
    return (
      <button
        type="button"
        onClick={handleBrowserSpeak}
        className={
          dark
            ? "inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-white/25"
            : "inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:border-emerald-300 hover:bg-emerald-50"
        }
      >
        {speakingFallback ? (
          <>
            <VolumeX className="h-3.5 w-3.5" />
            Stop Reading
          </>
        ) : (
          <>
            <Volume2 className="h-3.5 w-3.5 text-emerald-600" />
            Listen (Browser Voice)
          </>
        )}
      </button>
    );
  }

  if (!resolvedSrc) {
    return (
      <span
        className={
          dark
            ? "inline-flex items-center gap-1.5 text-[11px] text-white/80"
            : "inline-flex items-center gap-1.5 text-[11px] text-slate-500"
        }
      >
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
        Loading {label.toLowerCase()}...
      </span>
    );
  }

  return (
    <audio
      ref={audioRef}
      controls
      preload="metadata"
      src={resolvedSrc}
      onEnded={() => onEnded?.()}
      aria-label={label}
      className="h-8 w-full max-w-xs"
    />
  );
}
