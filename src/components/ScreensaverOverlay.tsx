import { useEffect, useRef, useState } from 'react';
import { SkipForward, Volume2, VolumeX, X } from 'lucide-react';
import { UiStrings } from '../i18n/locale';
import {
  LocalPhotoItem,
  RealTrailerItem,
  ScreensaverMode,
} from '../types/media';
import { StreamingBrandMark } from './StreamingBrandMark';

interface ScreensaverOverlayProps {
  mode: ScreensaverMode;
  isMuted: boolean;
  currentTrailer: RealTrailerItem | null;
  nextTrailer: RealTrailerItem | null;
  photos: LocalPhotoItem[];
  ui: UiStrings;
  rawLocale: string;
  onNextTrailer: () => void;
  onToggleMute: () => void;
  onExit: () => void;
}

export function ScreensaverOverlay({
  mode,
  isMuted,
  currentTrailer,
  nextTrailer,
  photos,
  ui,
  rawLocale,
  onNextTrailer,
  onToggleMute,
  onExit,
}: ScreensaverOverlayProps) {
  const [photoIdx, setPhotoIdx] = useState(0);
  const [now, setNow] = useState(() => new Date());
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [showHint, setShowHint] = useState(false);

  // Subtle decorative overlays: independent platform logo fade + one-time future upcoming notice
  const [showPlatformBadge, setShowPlatformBadge] = useState(false);
  const [showUpcomingNotice, setShowUpcomingNotice] = useState(false);

  const overlayRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const shownUpcomingIdsRef = useRef<Set<string>>(new Set());

  // Minimalist corner clock
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Auto-hide hover hint controls after inactivity
  useEffect(() => {
    if (!showHint) return;
    const timer = setTimeout(() => setShowHint(false), 3000);
    return () => clearTimeout(timer);
  }, [showHint]);

  // Keep DOM focus anchored inside the fullscreen screensaver across trailer switches
  useEffect(() => {
    const active = document.activeElement;
    if (!active || active === document.body || !overlayRef.current?.contains(active)) {
      overlayRef.current?.focus({ preventScroll: true });
    }
  }, [mode, currentTrailer?.id]);

  // Reset buffering poster state on trailer switch
  useEffect(() => {
    if (mode !== 'TRAILERS' || !currentTrailer) return;
    setIsVideoPlaying(false);
    setShowPlatformBadge(false);
    setShowUpcomingNotice(false);
  }, [mode, currentTrailer?.id]);

  // 1. Gradual fade-in / fade-out interval for streaming platform logo (only when confirmed)
  useEffect(() => {
    if (
      mode !== 'TRAILERS' ||
      !currentTrailer ||
      !currentTrailer.streamingPlatform ||
      !isVideoPlaying
    ) {
      setShowPlatformBadge(false);
      return;
    }

    let cancelled = false;
    let cycleTimeout: ReturnType<typeof setTimeout>;

    const runFadeCycle = (visible: boolean, delayMs: number) => {
      cycleTimeout = setTimeout(() => {
        if (cancelled) return;
        setShowPlatformBadge(visible);
        runFadeCycle(!visible, visible ? 6500 : 5500);
      }, delayMs);
    };

    runFadeCycle(true, 1400);

    return () => {
      cancelled = true;
      clearTimeout(cycleTimeout);
    };
  }, [mode, currentTrailer?.id, currentTrailer?.streamingPlatform, isVideoPlaying]);

  // 2. One-time temporary "Próximamente en..." notice strictly for confirmed future releases, never looping
  useEffect(() => {
    if (
      mode !== 'TRAILERS' ||
      !currentTrailer ||
      !currentTrailer.streamingPlatform ||
      !isVideoPlaying ||
      !currentTrailer.isUpcomingStreaming ||
      shownUpcomingIdsRef.current.has(currentTrailer.id)
    ) {
      setShowUpcomingNotice(false);
      return;
    }

    const appearTimer = setTimeout(() => {
      shownUpcomingIdsRef.current.add(currentTrailer.id);
      setShowUpcomingNotice(true);
    }, 3500);

    const disappearTimer = setTimeout(() => {
      setShowUpcomingNotice(false);
    }, 8000);

    return () => {
      clearTimeout(appearTimer);
      clearTimeout(disappearTimer);
    };
  }, [mode, currentTrailer?.id, currentTrailer?.isUpcomingStreaming, isVideoPlaying]);

  // Keep muted state synchronized
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = isMuted;
    }
  }, [isMuted]);

  // USB / Local photo slideshow rotation (supports unlimited galleries)
  useEffect(() => {
    if (mode !== 'LOCAL_IMAGES' || photos.length <= 1) return;
    const timer = setInterval(() => {
      setPhotoIdx((prev) => (prev + 1) % photos.length);
    }, 8000);
    return () => clearInterval(timer);
  }, [mode, photos.length]);

  useEffect(() => {
    if (photos.length > 0 && photoIdx >= photos.length) {
      setPhotoIdx(0);
    }
  }, [photos.length, photoIdx]);

  // Immediate exit on any keyboard / remote key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      onExit();
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [onExit]);

  const timeString = now.toLocaleTimeString(rawLocale || ui.bcp47, {
    hour: '2-digit',
    minute: '2-digit',
  });
  const dateString = now.toLocaleDateString(rawLocale || ui.bcp47, {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
  });

  const safePhotoIndex = photos.length > 0 ? photoIdx % photos.length : 0;
  const activePhoto = photos[safePhotoIndex];
  const nextPhoto =
    photos.length > 1 ? photos[(safePhotoIndex + 1) % photos.length] : null;

  return (
    <div
      ref={overlayRef}
      tabIndex={-1}
      onClick={onExit}
      onMouseMove={() => setShowHint(true)}
      className="fixed inset-0 z-50 bg-[#05070A] overflow-hidden select-none cursor-pointer outline-none"
    >
      {mode === 'TRAILERS' && currentTrailer && (
        <>
          {/* Preload next trailer artwork silently */}
          {nextTrailer && (
            <img
              src={nextTrailer.artworkUrl}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="hidden"
            />
          )}

          {/* Centered poster in its original aspect ratio while trailer loads or buffers */}
          <div
            className={`absolute inset-0 flex items-center justify-center p-10 bg-[#05070A] transition-opacity duration-700 pointer-events-none ${
              isVideoPlaying ? 'opacity-0' : 'opacity-100'
            }`}
          >
            <img
              src={currentTrailer.artworkUrl}
              alt={currentTrailer.title}
              referrerPolicy="no-referrer"
              className="max-h-[62vh] max-w-[80vw] w-auto h-auto object-contain rounded-xl shadow-2xl"
            />
          </div>

          {/* Fullscreen trailer video played edge-to-edge without borders */}
          <video
            ref={videoRef}
            key={currentTrailer.id}
            src={currentTrailer.videoUrl}
            autoPlay
            playsInline
            preload="auto"
            muted={isMuted}
            onPlaying={() => setIsVideoPlaying(true)}
            onCanPlay={() => setIsVideoPlaying(true)}
            onWaiting={() => setIsVideoPlaying(false)}
            onEnded={onNextTrailer}
            onError={onNextTrailer}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
              isVideoPlaying ? 'opacity-100' : 'opacity-0'
            }`}
          />

          {/* Subtle cinematic scrim for legibility */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/15 to-black/35 pointer-events-none" />

          {/* Top-left ambient streaming platform logo (only shown when confirmed) */}
          {currentTrailer.streamingPlatform && (
            <div
              className={`absolute top-8 left-10 pointer-events-none transition-opacity duration-1000 ease-in-out ${
                showPlatformBadge && !showHint ? 'opacity-85' : 'opacity-0'
              }`}
            >
              <StreamingBrandMark platform={currentTrailer.streamingPlatform} />
            </div>
          )}

          {/* Top-right one-time future release notice ("Próximamente en ...") */}
          {currentTrailer.streamingPlatform && (
            <div
              className={`absolute top-8 right-10 pointer-events-none transition-opacity duration-1000 ease-in-out ${
                showUpcomingNotice && !showHint ? 'opacity-85' : 'opacity-0'
              }`}
            >
              <span className="text-xs md:text-sm font-medium text-white/75 tracking-wide">
                {ui.comingSoonOnPrefix} {currentTrailer.streamingPlatform}
              </span>
            </div>
          )}

          {/* Discreet hover controls (yield cleanly when idle) */}
          <div
            onClick={(e) => e.stopPropagation()}
            className={`absolute top-8 left-10 right-10 flex items-center justify-between transition-opacity duration-500 ${
              showHint ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
          >
            <span className="text-xs text-white/60 tracking-wide">
              {ui.pressKeyToExit}
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onToggleMute}
                aria-label={isMuted ? 'Activar audio' : 'Silenciar audio'}
                className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur-md transition-colors cursor-pointer"
              >
                {isMuted ? (
                  <VolumeX className="w-4 h-4" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
              </button>
              <button
                type="button"
                onClick={onNextTrailer}
                aria-label="Siguiente tráiler"
                className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur-md transition-colors cursor-pointer"
              >
                <SkipForward className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onExit}
                aria-label="Cerrar vista previa"
                className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur-md transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Bottom title metadata + clean corner clock */}
          <div className="absolute bottom-10 left-10 right-10 flex items-end justify-between gap-10 pointer-events-none">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2 text-xs font-medium text-white/75 mb-2">
                <span>
                  {currentTrailer.mediaType === 'Serie'
                    ? ui.seriesLabel
                    : ui.movieLabel}
                </span>
                <span aria-hidden="true">·</span>
                <span>{currentTrailer.genre}</span>
                <span aria-hidden="true">·</span>
                <span>{currentTrailer.languageLabel}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {currentTrailer.releaseYear}
                </span>
              </div>
              <h2 className="text-3xl md:text-5xl font-semibold text-white tracking-tight text-balance">
                {currentTrailer.title}
              </h2>
              {currentTrailer.overview && (
                <p className="mt-2.5 text-sm md:text-base text-white/75 line-clamp-2 leading-relaxed">
                  {currentTrailer.overview}
                </p>
              )}
            </div>

            <div className="text-right shrink-0">
              <div className="text-5xl md:text-6xl font-light text-white font-mono tabular-nums tracking-tight">
                {timeString}
              </div>
              <div className="text-xs md:text-sm text-white/70 capitalize mt-1">
                {dateString}
              </div>
            </div>
          </div>
        </>
      )}

      {mode === 'LOCAL_IMAGES' && activePhoto && (
        <>
          {nextPhoto && (
            <img
              src={nextPhoto.imageUrl}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="hidden"
            />
          )}

          <img
            key={activePhoto.id}
            src={activePhoto.imageUrl}
            alt={activePhoto.name}
            referrerPolicy="no-referrer"
            onError={() => {
              if (photos.length > 1) {
                setPhotoIdx((prev) => (prev + 1) % photos.length);
              }
            }}
            className="absolute inset-0 w-full h-full object-cover animate-ken-burns transition-opacity duration-1000"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/25 pointer-events-none" />

          <div
            onClick={(e) => e.stopPropagation()}
            className={`absolute top-8 left-10 right-10 flex items-center justify-between transition-opacity duration-500 ${
              showHint ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
          >
            <span className="text-xs text-white/70">
              {activePhoto.name} · {activePhoto.sourceLabel} · {safePhotoIndex + 1}/{photos.length}
            </span>
            <div className="flex items-center gap-2">
              {photos.length > 1 && (
                <button
                  type="button"
                  onClick={() => setPhotoIdx((prev) => (prev + 1) % photos.length)}
                  aria-label="Siguiente foto"
                  className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur-md transition-colors cursor-pointer"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={onExit}
                aria-label="Cerrar vista previa"
                className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur-md transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="absolute bottom-10 right-10 text-right pointer-events-none">
            <div className="text-5xl md:text-6xl font-light text-white font-mono tabular-nums tracking-tight">
              {timeString}
            </div>
            <div className="text-xs md:text-sm text-white/70 capitalize mt-1">
              {dateString}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
