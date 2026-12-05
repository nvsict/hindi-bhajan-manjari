"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  FaArrowRight,
  FaChevronDown,
  FaChevronLeft,
  FaChevronRight,
  FaChevronUp,
  FaExternalLinkAlt,
  FaInstagram,
  FaMapMarkerAlt,
  FaPause,
  FaPlay,
  FaTimes,
  FaVolumeMute,
  FaVolumeUp,
  FaYoutube,
} from "react-icons/fa";
import {
  type SankirtanMediaItem,
  extractInstagramReelId,
  extractYouTubeId,
  getFormatTitleById,
} from "@/lib/sankirtanData";

interface VerticalReelsViewerProps {
  items: SankirtanMediaItem[];
  activeIndex: number;
  onChangeIndex: (nextIndex: number) => void;
  onClose: () => void;
  onBookFormat?: (eventType: string, title: string) => void;
}

export default function VerticalReelsViewer({
  items,
  activeIndex,
  onChangeIndex,
  onClose,
  onBookFormat,
}: VerticalReelsViewerProps) {
  const item = items[activeIndex];
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const touchStartY = useRef<number | null>(null);
  const touchStartX = useRef<number | null>(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [showPlayPulse, setShowPlayPulse] = useState(false);

  const ytId = item ? extractYouTubeId(item.media_url) : null;
  const igId = item ? extractInstagramReelId(item.media_url) : null;
  const isCustomControllable = Boolean(ytId) || (!igId && Boolean(item));

  useEffect(() => {
    setIsPlaying(true);
    setShowPlayPulse(false);
  }, [activeIndex]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  const goPrev = useCallback(() => {
    if (items.length <= 1) return;
    onChangeIndex((activeIndex - 1 + items.length) % items.length);
  }, [activeIndex, items.length, onChangeIndex]);

  const goNext = useCallback(() => {
    if (items.length <= 1) return;
    onChangeIndex((activeIndex + 1) % items.length);
  }, [activeIndex, items.length, onChangeIndex]);

  const sendYouTubeCmd = useCallback((func: string) => {
    try {
      iframeRef.current?.contentWindow?.postMessage(
        JSON.stringify({ event: "command", func, args: [] }),
        "*",
      );
    } catch {
      // Non-blocking
    }
  }, []);

  const togglePlayPause = useCallback(() => {
    if (igId) return;
    if (ytId) {
      if (isPlaying) {
        sendYouTubeCmd("pauseVideo");
        setIsPlaying(false);
      } else {
        sendYouTubeCmd("playVideo");
        setIsPlaying(true);
      }
      setShowPlayPulse(true);
      setTimeout(() => setShowPlayPulse(false), 650);
      return;
    }
    const vid = videoRef.current;
    if (vid) {
      if (vid.paused) {
        vid.play().catch(() => {});
        setIsPlaying(true);
      } else {
        vid.pause();
        setIsPlaying(false);
      }
      setShowPlayPulse(true);
      setTimeout(() => setShowPlayPulse(false), 650);
    }
  }, [igId, isPlaying, sendYouTubeCmd, ytId]);

  const toggleMute = useCallback(() => {
    if (igId) return;
    if (ytId) {
      if (isMuted) {
        sendYouTubeCmd("unMute");
        setIsMuted(false);
      } else {
        sendYouTubeCmd("mute");
        setIsMuted(true);
      }
      return;
    }
    const vid = videoRef.current;
    if (vid) {
      vid.muted = !vid.muted;
      setIsMuted(vid.muted);
    }
  }, [igId, isMuted, sendYouTubeCmd, ytId]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        e.preventDefault();
        goNext();
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        goPrev();
      } else if (e.key === " " && !igId) {
        e.preventDefault();
        togglePlayPause();
      } else if ((e.key === "m" || e.key === "M") && !igId) {
        toggleMute();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goNext, goPrev, igId, onClose, toggleMute, togglePlayPause]);

  if (!item) return null;

  return (
    <div
      className="fixed inset-0 z-[10000] bg-black/95 backdrop-blur-md flex items-center justify-center p-0 sm:p-4 select-none"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
    >
      {/* Desktop Left Arrow */}
      {items.length > 1 && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            goPrev();
          }}
          aria-label="पिछली रील"
          className="hidden md:flex w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white items-center justify-center mr-4 transition-all cursor-pointer shrink-0"
        >
          <FaChevronLeft />
        </button>
      )}

      {/* 9:16 Vertical Viewer Frame — Edge-to-edge on mobile, 9:16 card on sm+ */}
      <div
        className={`relative w-full h-[100dvh] sm:h-[min(88dvh,740px)] sm:w-auto sm:max-w-[400px] sm:aspect-[9/16] rounded-none sm:rounded-[26px] overflow-hidden bg-stone-950 sm:border sm:border-white/15 shadow-2xl flex flex-col ${
          igId ? "bg-stone-950" : ""
        }`}
        onClick={(e) => e.stopPropagation()}
        onTouchStart={(e) => {
          touchStartY.current = e.touches[0]?.clientY ?? null;
          touchStartX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          const endY = e.changedTouches[0]?.clientY;
          const endX = e.changedTouches[0]?.clientX;
          if (touchStartY.current !== null && endY !== undefined) {
            const dy = touchStartY.current - endY;
            if (dy > 55) goNext();
            else if (dy < -55) goPrev();
          }
          if (touchStartX.current !== null && endX !== undefined) {
            const dx = touchStartX.current - endX;
            if (Math.abs(dx) > 65) {
              if (dx > 0) goNext();
              else goPrev();
            }
          }
          touchStartY.current = null;
          touchStartX.current = null;
        }}
      >
        {/* Top Controls: Static header bar for Instagram (never overlaps embed), floating overlay for YouTube/Video */}
        <div
          className={`${
            igId
              ? "relative z-20 px-3.5 py-2.5 bg-stone-950 border-b border-white/10 shrink-0"
              : "absolute top-0 inset-x-0 z-20 p-3.5 bg-gradient-to-b from-black/80 via-black/35 to-transparent"
          } flex items-center justify-between gap-2`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold text-white backdrop-blur-md ${
                igId
                  ? "bg-gradient-to-r from-pink-600 to-rose-600"
                  : "bg-red-600/90"
              }`}
            >
              {igId ? (
                <>
                  <FaInstagram className="text-[11px]" /> Reel
                </>
              ) : (
                <>
                  <FaYoutube className="text-[11px]" /> Shorts
                </>
              )}
            </span>
            <span className="text-[11px] font-bold text-white/85 bg-black/45 px-2 py-0.5 rounded-full">
              {activeIndex + 1} / {items.length}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {isCustomControllable && (
              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? "आवाज़ चालू करें" : "म्यूट करें"}
                className="w-8 h-8 rounded-full bg-black/45 hover:bg-black/70 border border-white/15 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                {isMuted ? (
                  <FaVolumeMute className="text-xs" />
                ) : (
                  <FaVolumeUp className="text-xs" />
                )}
              </button>
            )}
            <a
              href={item.media_url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="मूल ऐप में खोलें"
              title="मूल ऐप में खोलें"
              className="w-8 h-8 rounded-full bg-black/45 hover:bg-black/70 border border-white/15 text-white flex items-center justify-center transition-colors"
            >
              <FaExternalLinkAlt className="text-[11px]" />
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="बंद करें"
              className="w-8 h-8 rounded-full bg-black/55 hover:bg-orange-600 border border-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <FaTimes className="text-xs" />
            </button>
          </div>
        </div>

        {/* Video Stage */}
        <div className="relative flex-1 min-h-0 w-full bg-black overflow-hidden">
          {ytId ? (
            <>
              <iframe
                key={item.id}
                ref={iframeRef}
                className="w-full h-full pointer-events-none scale-[1.02]"
                src={`https://www.youtube.com/embed/${ytId}?autoplay=1&controls=0&modestbranding=1&rel=0&iv_load_policy=3&playsinline=1&loop=1&playlist=${ytId}&enablejsapi=1${
                  isMuted ? "&mute=1" : ""
                }`}
                title={item.title}
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
              />
              {/* Custom Tap-to-Play/Pause Surface (hides YouTube native controls) */}
              <button
                type="button"
                onClick={togglePlayPause}
                aria-label={isPlaying ? "रोकें" : "चलाएँ"}
                className="absolute inset-0 z-10 w-full h-full cursor-pointer flex items-center justify-center bg-transparent"
              >
                {(!isPlaying || showPlayPulse) && (
                  <span className="w-16 h-16 rounded-full bg-black/55 backdrop-blur-md border border-white/25 text-white flex items-center justify-center shadow-2xl animate-pulse">
                    {isPlaying ? (
                      <FaPause className="text-xl" />
                    ) : (
                      <FaPlay className="text-xl ml-1" />
                    )}
                  </span>
                )}
              </button>
            </>
          ) : igId ? (
            <div className="relative w-full h-full bg-white flex items-center justify-center overflow-hidden">
              <iframe
                key={item.id}
                className="w-full h-full border-0"
                src={`https://www.instagram.com/reel/${igId}/embed/`}
                title={item.title}
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : (
            <video
              key={item.id}
              ref={videoRef}
              src={item.media_url}
              autoPlay
              loop
              playsInline
              onClick={togglePlayPause}
              className="w-full h-full object-cover cursor-pointer"
            />
          )}
        </div>

        {/* Right Floating Vertical Nav Rail (Mobile + Desktop) */}
        {items.length > 1 && (
          <div
            className={`absolute right-3 z-30 flex flex-col gap-2 ${
              igId ? "bottom-32" : "bottom-36"
            }`}
          >
            <button
              type="button"
              onClick={goPrev}
              aria-label="ऊपर / पिछली रील"
              className="w-9 h-9 rounded-full bg-black/65 hover:bg-black/85 backdrop-blur-md border border-white/25 text-white flex items-center justify-center cursor-pointer transition-colors shadow-lg"
            >
              <FaChevronUp className="text-xs" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="नीचे / अगली रील"
              className="w-9 h-9 rounded-full bg-black/65 hover:bg-black/85 backdrop-blur-md border border-white/25 text-white flex items-center justify-center cursor-pointer transition-colors shadow-lg"
            >
              <FaChevronDown className="text-xs" />
            </button>
          </div>
        )}

        {/* Bottom Info + Book CTA: Static footer for Instagram (no iframe occlusion), floating gradient for YouTube */}
        <div
          className={`${
            igId
              ? "relative z-20 px-4 py-3 bg-stone-950 border-t border-white/10 shrink-0"
              : "absolute bottom-0 inset-x-0 z-20 p-4 pt-10 bg-gradient-to-t from-black/95 via-black/75 to-transparent"
          }`}
        >
          <div className={igId ? "" : "pr-12"}>
            <div className="flex items-center gap-2 mb-1">
              <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-600 text-white">
                {getFormatTitleById(item.event_type)}
              </span>
              {item.city && (
                <span className="text-[11px] text-orange-200 flex items-center gap-1 truncate">
                  <FaMapMarkerAlt className="text-[10px] shrink-0" /> {item.city}
                </span>
              )}
            </div>
            <h3
              lang="hi"
              className="text-xs sm:text-sm font-bold text-white leading-snug line-clamp-1 sm:line-clamp-2"
            >
              {item.title}
            </h3>
          </div>

          {onBookFormat && (
            <button
              type="button"
              onClick={() => onBookFormat(item.event_type, item.title)}
              className="mt-2.5 w-full h-10 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg cursor-pointer transition-all"
            >
              इस भाव का संकीर्तन बुक करें <FaArrowRight className="text-[11px]" />
            </button>
          )}
        </div>
      </div>

      {/* Desktop Right Arrow */}
      {items.length > 1 && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            goNext();
          }}
          aria-label="अगली रील"
          className="hidden md:flex w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white items-center justify-center ml-4 transition-all cursor-pointer shrink-0"
        >
          <FaChevronRight />
        </button>
      )}
    </div>
  );
}
