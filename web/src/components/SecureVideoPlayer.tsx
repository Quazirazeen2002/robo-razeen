"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { Maximize, Pause, Play, Volume2, VolumeX } from "lucide-react";

/**
 * Extracts an 11-character YouTube video ID from any YouTube URL or raw ID.
 * Returns null if the source is a local/direct MP4 path.
 */
export function extractYouTubeId(input?: string | null): string | null {
  if (!input) return null;
  const trimmed = input.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube-nocookie\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /[?&]v=([a-zA-Z0-9_-]{11})/,
  ];
  for (const re of patterns) {
    const m = trimmed.match(re);
    if (m) return m[1];
  }
  return null;
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        el: string | HTMLElement,
        opts: Record<string, unknown>
      ) => {
        playVideo: () => void;
        pauseVideo: () => void;
        seekTo: (sec: number, allowSeekAhead: boolean) => void;
        getCurrentTime: () => number;
        getDuration: () => number;
        mute: () => void;
        unMute: () => void;
        setVolume: (vol: number) => void;
        getVolume: () => number;
        setPlaybackRate: (rate: number) => void;
        destroy: () => void;
      };
      PlayerState?: { ENDED: number; PLAYING: number; PAUSED: number };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

let ytApiPromise: Promise<void> | null = null;
function loadYouTubeIframeAPI(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.YT && window.YT.Player) return Promise.resolve();
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise((resolve) => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prev?.();
      resolve();
    };
    const tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    document.head.appendChild(tag);
  });
  return ytApiPromise;
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

interface SecureVideoPlayerProps {
  src?: string | null;
  title?: string;
  onTimeUpdateSec?: (sec: number) => void;
  onEnded?: () => void;
}

const SPEEDS = [0.75, 1, 1.25, 1.5];

export function SecureVideoPlayer({
  src,
  title = "Video",
  onTimeUpdateSec,
  onEnded,
}: SecureVideoPlayerProps) {
  const ytId = extractYouTubeId(src);
  const uniqueId = useId().replace(/:/g, "");
  const containerRef = useRef<HTMLDivElement>(null);
  const mp4Ref = useRef<HTMLVideoElement>(null);
  const ytPlayerRef = useRef<InstanceType<NonNullable<Window["YT"]>["Player"]> | null>(null);

  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(100);
  const [rate, setRate] = useState(1);
  const [currentSec, setCurrentSec] = useState(0);
  const [durationSec, setDurationSec] = useState(0);
  const [controlsVisible, setControlsVisible] = useState(true);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function showControlsTemporarily() {
    setControlsVisible(true);
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(() => {
      setControlsVisible(false);
    }, 3200);
  }

  // Reset state on source change
  useEffect(() => {
    setPlaying(false);
    setCurrentSec(0);
    setDurationSec(0);
    setRate(1);
  }, [src]);

  // Mount YouTube IFrame API when source is a YouTube Unlisted ID/URL
  useEffect(() => {
    if (!ytId) return;
    let cancelled = false;
    let pollTimer: ReturnType<typeof setInterval> | null = null;

    loadYouTubeIframeAPI().then(() => {
      if (cancelled || !window.YT?.Player) return;
      const elId = `yt-frame-${uniqueId}`;
      ytPlayerRef.current = new window.YT.Player(elId, {
        videoId: ytId,
        host: "https://www.youtube-nocookie.com",
        playerVars: {
          controls: 0,
          modestbranding: 1,
          rel: 0,
          showinfo: 0,
          fs: 0,
          iv_load_policy: 3,
          cc_load_policy: 0,
          disablekb: 1,
          playsinline: 1,
        },
        events: {
          onReady: (e: {
            target: {
              getDuration: () => number;
              setVolume: (v: number) => void;
              unMute: () => void;
            };
          }) => {
            setDurationSec(e.target.getDuration() || 0);
            e.target.unMute();
            e.target.setVolume(100);
          },
          onStateChange: (e: { data: number }) => {
            if (e.data === 1) setPlaying(true);
            else if (e.data === 2) setPlaying(false);
            else if (e.data === 0) {
              setPlaying(false);
              onEnded?.();
            }
          },
        },
      });

      pollTimer = setInterval(() => {
        const p = ytPlayerRef.current;
        if (!p || typeof p.getCurrentTime !== "function") return;
        const t = p.getCurrentTime() || 0;
        const d = p.getDuration() || 0;
        setCurrentSec(t);
        if (d > 0) setDurationSec(d);
        onTimeUpdateSec?.(t);
      }, 800);
    });

    return () => {
      cancelled = true;
      if (pollTimer) clearInterval(pollTimer);
      ytPlayerRef.current?.destroy();
      ytPlayerRef.current = null;
    };
  }, [ytId, uniqueId, onEnded, onTimeUpdateSec]);

  function togglePlay() {
    if (ytId && ytPlayerRef.current) {
      if (playing) ytPlayerRef.current.pauseVideo();
      else ytPlayerRef.current.playVideo();
      return;
    }
    if (mp4Ref.current) {
      if (mp4Ref.current.paused) {
        mp4Ref.current.play();
        setPlaying(true);
      } else {
        mp4Ref.current.pause();
        setPlaying(false);
      }
    }
  }

  function handleSeek(nextSec: number) {
    setCurrentSec(nextSec);
    if (ytId && ytPlayerRef.current) {
      ytPlayerRef.current.seekTo(nextSec, true);
    } else if (mp4Ref.current) {
      mp4Ref.current.currentTime = nextSec;
    }
  }

  function toggleMute() {
    const next = !muted;
    setMuted(next);
    if (ytId && ytPlayerRef.current) {
      if (next) ytPlayerRef.current.mute();
      else {
        ytPlayerRef.current.unMute();
        if (volume === 0) {
          setVolume(100);
          ytPlayerRef.current.setVolume(100);
        }
      }
    } else if (mp4Ref.current) {
      mp4Ref.current.muted = next;
    }
  }

  function handleVolumeChange(nextVol: number) {
    const clamped = Math.max(0, Math.min(100, nextVol));
    setVolume(clamped);
    const isZero = clamped === 0;
    setMuted(isZero);
    if (ytId && ytPlayerRef.current) {
      if (isZero) {
        ytPlayerRef.current.mute();
      } else {
        ytPlayerRef.current.unMute();
        ytPlayerRef.current.setVolume(clamped);
      }
    } else if (mp4Ref.current) {
      mp4Ref.current.muted = isZero;
      mp4Ref.current.volume = clamped / 100;
    }
  }

  function cycleRate() {
    const nextRate = SPEEDS[(SPEEDS.indexOf(rate) + 1) % SPEEDS.length];
    setRate(nextRate);
    if (ytId && ytPlayerRef.current) {
      ytPlayerRef.current.setPlaybackRate(nextRate);
    } else if (mp4Ref.current) {
      mp4Ref.current.playbackRate = nextRate;
    }
  }

  function handleFullscreen() {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      el.requestFullscreen?.().catch(() => {});
    }
  }

  const progressPct = durationSec > 0 ? Math.min(100, (currentSec / durationSec) * 100) : 0;

  return (
    <div
      ref={containerRef}
      onContextMenu={(e) => e.preventDefault()}
      onMouseMove={showControlsTemporarily}
      onTouchStart={showControlsTemporarily}
      className="group relative aspect-video w-full overflow-hidden rounded-[16px] bg-[#0d1f40] select-none"
    >
      {/* Video Layer */}
      {ytId ? (
        <div className="pointer-events-none h-full w-full scale-[1.01]">
          <div id={`yt-frame-${uniqueId}`} className="h-full w-full" />
        </div>
      ) : (
        <video
          ref={mp4Ref}
          key={src || "empty"}
          src={src || undefined}
          playsInline
          preload="metadata"
          controlsList="nodownload noplaybackrate"
          disablePictureInPicture
          onClick={togglePlay}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onLoadedMetadata={(e) => setDurationSec(e.currentTarget.duration || 0)}
          onTimeUpdate={(e) => {
            const t = e.currentTarget.currentTime;
            setCurrentSec(t);
            onTimeUpdateSec?.(t);
          }}
          onEnded={() => {
            setPlaying(false);
            onEnded?.();
          }}
          className="h-full w-full cursor-pointer object-contain bg-black"
        />
      )}

      {/* Transparent Interaction Shield for YouTube (Blocks YouTube title, share, logo & right-click) */}
      {ytId && (
        <button
          type="button"
          onClick={togglePlay}
          aria-label={playing ? `Pause ${title}` : `Play ${title}`}
          className="absolute inset-0 z-10 h-full w-full cursor-pointer bg-transparent"
        />
      )}

      {/* Center Play Overlay when Paused */}
      {!playing && (
        <button
          type="button"
          onClick={togglePlay}
          aria-label={`Play ${title}`}
          className="absolute left-1/2 top-1/2 z-20 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#f7fafd]/95 text-[#132b57] shadow-lg transition-transform hover:scale-105"
        >
          <Play className="ml-0.5 h-6 w-6 fill-current" />
        </button>
      )}

      {/* Custom Minimalist Control Bar (Touch-Friendly & Auto-Hides While Playing) */}
      <div
        className={`absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#0d1f40]/95 via-[#0d1f40]/60 to-transparent px-3 pb-2.5 pt-7 transition-opacity duration-200 sm:px-4 sm:pb-3 ${
          !playing || controlsVisible ? "opacity-100" : "opacity-0 sm:group-hover:opacity-100"
        }`}
      >
        {/* Seek Bar */}
        <input
          type="range"
          min={0}
          max={Math.max(1, durationSec)}
          step={0.5}
          value={currentSec}
          onChange={(e) => handleSeek(Number(e.target.value))}
          aria-label="Seek video"
          className="mb-2 h-1 w-full cursor-pointer appearance-none rounded-full bg-white/30 accent-[#5cd2ff]"
          style={{
            background: `linear-gradient(to right, #5cd2ff ${progressPct}%, rgba(255,255,255,0.28) ${progressPct}%)`,
          }}
        />

        <div className="flex items-center justify-between gap-3 text-xs text-[#f7fafd]">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={togglePlay}
              className="hover:text-[#5cd2ff]"
              aria-label={playing ? "Pause" : "Play"}
            >
              {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </button>

            {/* Synced Volume Control (Controls YouTube & MP4 volume directly 0–100%) */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={toggleMute}
                className="hover:text-[#5cd2ff]"
                aria-label={muted ? "Unmute" : "Mute"}
              >
                {muted || volume === 0 ? (
                  <VolumeX className="h-4 w-4" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={muted ? 0 : volume}
                onChange={(e) => handleVolumeChange(Number(e.target.value))}
                aria-label="Volume"
                className="h-1 w-16 cursor-pointer appearance-none rounded-full bg-white/30 accent-[#5cd2ff] sm:w-20"
                style={{
                  background: `linear-gradient(to right, #5cd2ff ${muted ? 0 : volume}%, rgba(255,255,255,0.28) ${muted ? 0 : volume}%)`,
                }}
              />
              <span className="font-mono-code hidden text-[10px] text-white/75 sm:inline">
                {muted ? 0 : volume}%
              </span>
            </div>

            <span className="font-mono-code text-[11px] text-white/85">
              {formatTime(currentSec)} / {formatTime(durationSec)}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={cycleRate}
              className="font-mono-code rounded-full bg-white/15 px-2 py-0.5 text-[11px] hover:bg-white/25"
            >
              {rate}x
            </button>
            <button
              type="button"
              onClick={handleFullscreen}
              className="hover:text-[#5cd2ff]"
              aria-label="Fullscreen"
            >
              <Maximize className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
