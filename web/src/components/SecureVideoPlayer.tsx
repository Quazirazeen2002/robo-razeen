"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { Maximize, Minimize, Pause, Play, Volume2, VolumeX } from "lucide-react";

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
  const ytReadyRef = useRef(false);
  const pendingPlayRef = useRef(false);

  // Keep callbacks in refs so YouTube IFrame NEVER remounts on parent re-renders
  const onTimeUpdateRef = useRef(onTimeUpdateSec);
  const onEndedRef = useRef(onEnded);
  useEffect(() => {
    onTimeUpdateRef.current = onTimeUpdateSec;
    onEndedRef.current = onEnded;
  }, [onTimeUpdateSec, onEnded]);

  const [playing, setPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(100);
  const [rate, setRate] = useState(1);
  const [currentSec, setCurrentSec] = useState(0);
  const [durationSec, setDurationSec] = useState(0);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isPseudoFullscreen, setIsPseudoFullscreen] = useState(false);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function showControlsTemporarily() {
    setControlsVisible(true);
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(() => {
      setControlsVisible(false);
    }, 3000);
  }

  // Reset state on source change
  useEffect(() => {
    setPlaying(false);
    setHasStarted(false);
    setCurrentSec(0);
    setDurationSec(0);
    setRate(1);
    ytReadyRef.current = false;
    pendingPlayRef.current = false;
  }, [src]);

  // Mount YouTube IFrame API ONCE per ytId (stable dependencies -> instant 1-click play)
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
          origin: typeof window !== "undefined" ? window.location.origin : undefined,
        },
        events: {
          onReady: (e: {
            target: {
              getDuration: () => number;
              setVolume: (v: number) => void;
              unMute: () => void;
              playVideo: () => void;
            };
          }) => {
            ytReadyRef.current = true;
            setDurationSec(e.target.getDuration() || 0);
            e.target.unMute();
            e.target.setVolume(100);
            if (pendingPlayRef.current) {
              pendingPlayRef.current = false;
              e.target.playVideo();
            }
          },
          onStateChange: (e: { data: number }) => {
            if (e.data === 1) {
              setPlaying(true);
              setHasStarted(true);
              showControlsTemporarily();
            } else if (e.data === 2) {
              setPlaying(false);
              setControlsVisible(true);
            } else if (e.data === 0) {
              setPlaying(false);
              setControlsVisible(true);
              onEndedRef.current?.();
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
        onTimeUpdateRef.current?.(t);
      }, 800);
    });

    return () => {
      cancelled = true;
      ytReadyRef.current = false;
      if (pollTimer) clearInterval(pollTimer);
      ytPlayerRef.current?.destroy();
      ytPlayerRef.current = null;
    };
  }, [ytId, uniqueId]);

  // Listen for native fullscreen exit & mobile orientation rotation
  useEffect(() => {
    const onFsChange = () => {
      const doc = document as Document & { webkitFullscreenElement?: Element };
      const active = Boolean(document.fullscreenElement || doc.webkitFullscreenElement);
      setIsFullscreen(active);
      if (!active) {
        setIsPseudoFullscreen(false);
        try {
          (screen.orientation as unknown as { unlock?: () => void })?.unlock?.();
        } catch {
          // ignore
        }
      }
    };

    const onOrientationChange = () => {
      if (typeof window === "undefined") return;
      const isMobileLandscape =
        window.innerWidth > window.innerHeight && window.innerHeight <= 540;
      if (playing && isMobileLandscape) {
        setIsPseudoFullscreen(true);
        setIsFullscreen(true);
      } else if (!document.fullscreenElement && !isMobileLandscape && isPseudoFullscreen) {
        setIsPseudoFullscreen(false);
        setIsFullscreen(false);
      }
    };

    document.addEventListener("fullscreenchange", onFsChange);
    document.addEventListener("webkitfullscreenchange", onFsChange);
    window.addEventListener("orientationchange", onOrientationChange);
    window.addEventListener("resize", onOrientationChange);
    return () => {
      document.removeEventListener("fullscreenchange", onFsChange);
      document.removeEventListener("webkitfullscreenchange", onFsChange);
      window.removeEventListener("orientationchange", onOrientationChange);
      window.removeEventListener("resize", onOrientationChange);
    };
  }, [playing, isPseudoFullscreen]);

  // Lock body scroll during CSS-based mobile fullscreen
  useEffect(() => {
    if (!isPseudoFullscreen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isPseudoFullscreen]);

  function togglePlay() {
    showControlsTemporarily();
    if (ytId) {
      if (ytPlayerRef.current && ytReadyRef.current) {
        if (playing) {
          ytPlayerRef.current.pauseVideo();
          setPlaying(false);
        } else {
          ytPlayerRef.current.playVideo();
          setPlaying(true);
          setHasStarted(true);
        }
      } else {
        // Queue instant play as soon as IFrame finishes initializing
        pendingPlayRef.current = true;
        setPlaying(true);
        setHasStarted(true);
      }
      return;
    }
    if (mp4Ref.current) {
      if (mp4Ref.current.paused) {
        mp4Ref.current.play().catch(() => {});
        setPlaying(true);
      } else {
        mp4Ref.current.pause();
        setPlaying(false);
      }
    }
  }

  function handleSeek(nextSec: number) {
    setCurrentSec(nextSec);
    if (ytId && ytPlayerRef.current && ytReadyRef.current) {
      ytPlayerRef.current.seekTo(nextSec, true);
    } else if (mp4Ref.current) {
      mp4Ref.current.currentTime = nextSec;
    }
  }

  function toggleMute() {
    const next = !muted;
    setMuted(next);
    if (ytId && ytPlayerRef.current && ytReadyRef.current) {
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
    if (ytId && ytPlayerRef.current && ytReadyRef.current) {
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
    if (ytId && ytPlayerRef.current && ytReadyRef.current) {
      ytPlayerRef.current.setPlaybackRate(nextRate);
    } else if (mp4Ref.current) {
      mp4Ref.current.playbackRate = nextRate;
    }
  }

  async function handleFullscreen() {
    const el = containerRef.current as
      | (HTMLDivElement & { webkitRequestFullscreen?: () => Promise<void> | void })
      | null;
    if (!el) return;

    const doc = document as Document & {
      webkitFullscreenElement?: Element;
      webkitExitFullscreen?: () => Promise<void> | void;
    };

    const currentlyFull = Boolean(
      document.fullscreenElement || doc.webkitFullscreenElement || isPseudoFullscreen
    );

    if (currentlyFull) {
      if (document.fullscreenElement) {
        await document.exitFullscreen().catch(() => {});
      } else if (doc.webkitFullscreenElement) {
        await doc.webkitExitFullscreen?.();
      }
      setIsPseudoFullscreen(false);
      setIsFullscreen(false);
      try {
        (screen.orientation as unknown as { unlock?: () => void })?.unlock?.();
      } catch {
        // ignore
      }
      return;
    }

    // Enter fullscreen: try native API first, fallback to full-viewport CSS mode (essential for iOS Safari)
    let enteredNative = false;
    try {
      if (el.requestFullscreen) {
        await el.requestFullscreen();
        enteredNative = true;
      } else if (el.webkitRequestFullscreen) {
        await el.webkitRequestFullscreen();
        enteredNative = true;
      }
    } catch {
      enteredNative = false;
    }

    if (!enteredNative) {
      setIsPseudoFullscreen(true);
    }
    setIsFullscreen(true);

    // Request landscape orientation on mobile devices that support Screen Orientation Lock
    try {
      const ori = screen.orientation as unknown as { lock?: (mode: string) => Promise<void> };
      await ori?.lock?.("landscape");
    } catch {
      // iOS Safari & desktop browsers ignore orientation lock — user can freely rotate phone
    }
  }

  const progressPct = durationSec > 0 ? Math.min(100, (currentSec / durationSec) * 100) : 0;

  return (
    <div
      ref={containerRef}
      onContextMenu={(e) => e.preventDefault()}
      onMouseMove={showControlsTemporarily}
      onTouchStart={showControlsTemporarily}
      className={
        isPseudoFullscreen
          ? "group fixed inset-0 z-[9999] flex h-[100dvh] w-screen items-center justify-center overflow-hidden bg-black select-none"
          : "group relative aspect-video w-full overflow-hidden rounded-[16px] bg-[#0d1f40] select-none"
      }
    >
      {/* Video Layer */}
      {ytId ? (
        <div
          className={`pointer-events-none ${
            isPseudoFullscreen ? "aspect-video max-h-full w-full max-w-full" : "h-full w-full scale-[1.01]"
          }`}
        >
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
            onTimeUpdateRef.current?.(t);
          }}
          onEnded={() => {
            setPlaying(false);
            onEndedRef.current?.();
          }}
          className="h-full w-full cursor-pointer bg-black object-contain"
        />
      )}

      {/* Clean Poster Mask before 1st Play (Hides YouTube's red button & "Watch on YouTube" chrome) */}
      {ytId && !hasStarted && (
        <div
          onClick={togglePlay}
          className="absolute inset-0 z-15 cursor-pointer bg-[#000B7F]"
        >
          <img
            src={`https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`}
            alt={title}
            className="h-full w-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#000B7F]/80 via-[#000B7F]/20 to-transparent" />
        </div>
      )}

      {/* Transparent Interaction Shield for YouTube (1-Click Play/Pause + Blocks YouTube logo/share/right-click) */}
      {ytId && (
        <button
          type="button"
          onClick={togglePlay}
          aria-label={playing ? `Pause ${title}` : `Play ${title}`}
          className="absolute inset-0 z-10 h-full w-full cursor-pointer bg-transparent"
        />
      )}

      {/* Center Play Overlay when Paused (1-Click Instant Start) */}
      {!playing && (
        <button
          type="button"
          onClick={togglePlay}
          aria-label={`Play ${title}`}
          className="absolute left-1/2 top-1/2 z-20 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#CBF36A] text-[#000B7F] shadow-xl transition-transform hover:scale-105 active:scale-95"
        >
          <Play className="ml-0.5 h-7 w-7 fill-current" />
        </button>
      )}

      {/* Custom Minimalist Control Bar (Touch-Friendly & Auto-Hides While Playing) */}
      <div
        className={`absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#0d1f40]/95 via-[#0d1f40]/60 to-transparent px-3 pb-3 pt-8 transition-opacity duration-200 sm:px-4 ${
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
          className="mb-2.5 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/30 accent-[#5cd2ff]"
          style={{
            background: `linear-gradient(to right, #5cd2ff ${progressPct}%, rgba(255,255,255,0.28) ${progressPct}%)`,
          }}
        />

        <div className="flex items-center justify-between gap-3 text-xs text-[#f7fafd]">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={togglePlay}
              className="p-1 hover:text-[#5cd2ff]"
              aria-label={playing ? "Pause" : "Play"}
            >
              {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </button>

            {/* Synced Volume Control */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={toggleMute}
                className="p-1 hover:text-[#5cd2ff]"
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
                className="h-1 w-14 cursor-pointer appearance-none rounded-full bg-white/30 accent-[#5cd2ff] sm:w-20"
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
              className="font-mono-code rounded-full bg-white/15 px-2.5 py-1 text-[11px] hover:bg-white/25"
            >
              {rate}x
            </button>
            <button
              type="button"
              onClick={handleFullscreen}
              className="rounded-full bg-white/15 p-1.5 hover:bg-white/25 hover:text-[#5cd2ff]"
              aria-label={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
            >
              {isFullscreen ? (
                <Minimize className="h-4 w-4" />
              ) : (
                <Maximize className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
