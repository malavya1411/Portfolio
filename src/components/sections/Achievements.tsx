"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Trophy,
  Award,
  GraduationCap,
  Medal,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  X,
} from "lucide-react";
import { Container } from "@/components/ui/Container";
import { achievements } from "@/lib/data";
import type { Achievement } from "@/lib/data";

function getIcon(a: Achievement) {
  if (a.title.toLowerCase().includes("finalist") || a.title.toLowerCase().includes("top"))
    return Trophy;
  if (a.title.toLowerCase().includes("runner")) return Award;
  if (a.title.toLowerCase().includes("cgpa")) return GraduationCap;
  return Medal;
}

const orderedAchievements = [...achievements].reverse();

export function Achievements() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [previewCert, setPreviewCert] = useState<string | null>(null);
  const total = orderedAchievements.length;
  const pauseTimerRef = useRef<NodeJS.Timeout | null>(null);
  const timelineRef = useRef<HTMLDivElement>(null);

  // Keep refs for event listeners and interval loops to prevent HMR hook array size mismatches
  const isPausedRef = useRef(isPaused);
  const previewCertRef = useRef(previewCert);

  useEffect(() => {
    isPausedRef.current = isPaused;
    previewCertRef.current = previewCert;
  }, [isPaused, previewCert]);

  // Single helper to trigger user interaction pause (5 seconds)
  const handleUserInteraction = useCallback(() => {
    setIsPaused(true);
    if (pauseTimerRef.current) clearTimeout(pauseTimerRef.current);
    pauseTimerRef.current = setTimeout(() => {
      setIsPaused(false);
    }, 5000);
  }, []);

  const nextSlide = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const prevSlide = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  const goToSlide = (index: number) => {
    handleUserInteraction();
    setActiveIndex(index);
  };

  // Autoplay 2000ms timer — constant dependency array size [total]
  useEffect(() => {
    const interval = setInterval(() => {
      if (!isPausedRef.current && previewCertRef.current === null) {
        setActiveIndex((prev) => (prev + 1) % total);
      }
    }, 2000);
    return () => clearInterval(interval);
  }, [total]);

  // Keyboard navigation (ArrowLeft / ArrowRight / Escape)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && previewCertRef.current !== null) {
        setPreviewCert(null);
        handleUserInteraction();
      } else if (e.key === "ArrowLeft" && previewCertRef.current === null) {
        handleUserInteraction();
        prevSlide();
      } else if (e.key === "ArrowRight" && previewCertRef.current === null) {
        handleUserInteraction();
        nextSlide();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleUserInteraction, nextSlide, prevSlide]);

  // Scroll active timeline node into view smoothly on mobile / small viewports
  useEffect(() => {
    if (timelineRef.current) {
      const container = timelineRef.current;
      const buttons = container.querySelectorAll<HTMLButtonElement>("button");
      const activeEl = buttons[activeIndex];
      if (activeEl) {
        const scrollLeft =
          activeEl.offsetLeft - container.clientWidth / 2 + activeEl.clientWidth / 2;
        container.scrollTo({ left: Math.max(0, scrollLeft), behavior: "smooth" });
      }
    }
  }, [activeIndex]);

  const openCertModal = (certUrl: string) => {
    setPreviewCert(certUrl);
  };

  const closeCertModal = () => {
    setPreviewCert(null);
    handleUserInteraction();
  };

  return (
    <section id="achievements" className="py-10 sm:py-14 overflow-hidden relative">
      <Container>
        {/* Section Heading — Tightened Spacing & Bigger Typography */}
        <motion.div
          className="mb-8 sm:mb-10 text-center max-w-2xl mx-auto"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
        >
          <span className="mb-2 inline-block text-sm font-extrabold tracking-[0.22em] uppercase text-accent">
            Achievements
          </span>
          <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-text-primary">
            Recognition
          </h2>
          <p className="mt-2 text-base sm:text-lg text-text-secondary font-medium">
            Highlights from hackathons, competitions, and honors.
          </p>
        </motion.div>

        {/* ─── 1. TIMELINE TRACK WITH FLUID SPRING ANIMATIONS ─── */}
        <div className="relative mb-8 sm:mb-10 max-w-5xl mx-auto px-2 sm:px-4">
          {/* Subtle edge fades for horizontal scroll on smaller viewports */}
          <div className="pointer-events-none absolute left-2 sm:left-4 top-0 bottom-0 w-8 bg-gradient-to-r from-bg to-transparent z-20 lg:hidden" />
          <div className="pointer-events-none absolute right-2 sm:right-4 top-0 bottom-0 w-8 bg-gradient-to-l from-bg to-transparent z-20 lg:hidden" />

          <div
            ref={timelineRef}
            aria-label="Achievement timeline"
            className="overflow-x-auto pt-4 pb-2 scrollbar-none no-scrollbar snap-x relative w-full"
          >
            <div className="flex items-start justify-between min-w-[780px] lg:min-w-0 w-full relative px-4 sm:px-6">
              {/* Background + GPU-accelerated progress track aligned dead-center through the dot row */}
              <div className="absolute left-[46px] sm:left-[56px] right-[46px] sm:right-[56px] top-[38px] h-[2px] -translate-y-1/2 pointer-events-none z-0 rounded-full overflow-hidden">
                <div className="absolute inset-0 bg-border-strong/50" />
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-accent via-accent to-accent-hover origin-left will-change-transform"
                  initial={false}
                  animate={{
                    scaleX: total > 1 ? activeIndex / (total - 1) : 0,
                  }}
                  transition={{
                    type: "spring",
                    stiffness: 220,
                    damping: 30,
                    mass: 0.9,
                  }}
                />
              </div>

              {orderedAchievements.map((item, idx) => {
                const isActive = idx === activeIndex;
                const isPast = idx < activeIndex;

                return (
                  <button
                    key={item.title + idx}
                    onClick={() => goToSlide(idx)}
                    title={`${item.title} — ${item.event} (${item.year})`}
                    className="flex flex-col items-center group relative cursor-pointer focus:outline-none snap-center shrink-0 lg:shrink lg:flex-1 z-10 w-[64px] sm:w-[72px] lg:w-auto"
                    aria-label={`Go to ${item.title} (${item.year})`}
                    aria-current={isActive ? "true" : undefined}
                  >
                    {/* Year Label */}
                    <motion.span
                      className="text-[11px] sm:text-xs font-mono h-5 flex items-center justify-center mb-1.5 select-none"
                      animate={{
                        opacity: isActive ? 1 : isPast ? 0.8 : 0.55,
                        y: isActive ? -2 : 0,
                      }}
                      transition={{ type: "spring", stiffness: 320, damping: 26 }}
                    >
                      <span
                        className={
                          isActive
                            ? "font-bold text-accent"
                            : isPast
                              ? "font-semibold text-accent/75 group-hover:text-accent transition-colors"
                              : "font-medium text-text-tertiary group-hover:text-text-secondary transition-colors"
                        }
                      >
                        {item.year}
                      </span>
                    </motion.span>

                    {/* Circular Node Row (centered at top-[38px] relative to parent) */}
                    <div className="h-6 flex items-center justify-center relative w-full">
                      {/* Gliding active halo */}
                      {isActive && (
                        <motion.span
                          layoutId="timeline-active-halo"
                          className="absolute w-8 h-8 rounded-full bg-accent/20 ring-1 ring-accent/25 pointer-events-none"
                          transition={{
                            type: "spring",
                            stiffness: 340,
                            damping: 28,
                            mass: 0.75,
                          }}
                        />
                      )}

                      {/* Gliding active node dot */}
                      {isActive ? (
                        <motion.span
                          layoutId="timeline-active-dot"
                          className="relative z-10 w-5 h-5 rounded-full bg-accent shadow-[0_0_16px_rgba(194,106,58,0.5)] flex items-center justify-center"
                          transition={{
                            type: "spring",
                            stiffness: 380,
                            damping: 30,
                            mass: 0.7,
                          }}
                        >
                          <motion.span
                            className="w-2 h-2 rounded-full bg-white"
                            animate={{ scale: [1, 1.25, 1] }}
                            transition={{
                              duration: 1.8,
                              repeat: Infinity,
                              ease: "easeInOut",
                            }}
                          />
                        </motion.span>
                      ) : (
                        <motion.span
                          whileHover={{ scale: 1.3 }}
                          whileTap={{ scale: 0.9 }}
                          transition={{ type: "spring", stiffness: 450, damping: 22 }}
                          className={`relative z-10 rounded-full transition-colors duration-200 ${
                            isPast
                              ? "w-3 h-3 bg-accent/85 ring-2 ring-accent/20 group-hover:bg-accent"
                              : "w-3 h-3 bg-surface border-2 border-border-strong group-hover:border-accent"
                          }`}
                        />
                      )}
                    </div>

                    {/* Hover Tooltip (desktop) */}
                    <span className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-surface/95 backdrop-blur-sm border border-border-strong px-2 py-0.5 text-[10px] font-semibold text-text-primary shadow-md opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 hidden lg:block z-30">
                      {item.title}
                    </span>

                    {/* Minimal dot marker caption (only short rank/index or blank space to avoid mid-word ellipses) */}
                    <span
                      className={`mt-1.5 text-[10px] font-mono transition-colors duration-200 select-none ${
                        isActive
                          ? "text-accent font-bold"
                          : isPast
                            ? "text-text-tertiary/80 group-hover:text-text-secondary"
                            : "text-text-tertiary/55 group-hover:text-text-secondary"
                      }`}
                    >
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Smooth active milestone caption below the track — zero truncation */}
          <div className="mt-2 h-11 flex items-center justify-center overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeIndex}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-surface/80 backdrop-blur-sm border border-border-strong/70 shadow-sm max-w-full"
              >
                <span className="text-[11px] font-mono font-bold text-accent shrink-0">
                  {String(activeIndex + 1).padStart(2, "0")}/{String(total).padStart(2, "0")}
                </span>
                <span className="w-1 h-1 rounded-full bg-border-strong shrink-0" />
                <span className="text-xs sm:text-sm font-bold text-text-primary truncate">
                  {orderedAchievements[activeIndex].title}
                </span>
                <span className="hidden sm:inline text-xs text-text-secondary font-medium truncate">
                  — {orderedAchievements[activeIndex].event}
                </span>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* ─── 2. COVER FLOW CERTIFICATE CAROUSEL ───────────────────────────── */}
        <div className="relative min-h-[440px] sm:min-h-[480px] flex items-center justify-center px-2 sm:px-4">
          {/* Navigation Buttons Overlay */}
          <button
            onClick={() => {
              handleUserInteraction();
              prevSlide();
            }}
            className="absolute left-1 sm:left-4 z-40 flex h-11 w-11 items-center justify-center rounded-full bg-surface text-text-primary border border-border-strong shadow-xl hover:scale-110 hover:bg-elevated hover:text-accent transition-all cursor-pointer"
            aria-label="Previous certificate"
          >
            <ChevronLeft size={22} />
          </button>

          <button
            onClick={() => {
              handleUserInteraction();
              nextSlide();
            }}
            className="absolute right-1 sm:right-4 z-40 flex h-11 w-11 items-center justify-center rounded-full bg-surface text-text-primary border border-border-strong shadow-xl hover:scale-110 hover:bg-elevated hover:text-accent transition-all cursor-pointer"
            aria-label="Next certificate"
          >
            <ChevronRight size={22} />
          </button>

          {/* Cards Stack Container */}
          <div className="relative w-full max-w-4xl h-[410px] sm:h-[450px] flex items-center justify-center">
            {orderedAchievements.map((item, index) => {
              // Calculate relative circular offset
              let offset = index - activeIndex;
              if (offset < -Math.floor(total / 2)) offset += total;
              if (offset > Math.floor(total / 2)) offset -= total;

              const isCenter = offset === 0;
              const isPrev = offset === -1;
              const isNext = offset === 1;
              const isVisible = isCenter || isPrev || isNext;

              const Icon = getIcon(item);

              // Cover Flow horizontal offsets
              let xOffset = 0;
              if (isPrev) xOffset = -340;
              if (isNext) xOffset = 340;

              return (
                <motion.div
                  key={item.title + index}
                  className={`absolute w-[320px] sm:w-[400px] md:w-[440px] rounded-3xl border bg-surface p-6 sm:p-7 shadow-2xl transition-shadow duration-300 ${
                    isCenter
                      ? "border-accent/50 ring-2 ring-accent/20 shadow-accent/20 z-30"
                      : "border-border-strong cursor-pointer z-10"
                  }`}
                  initial={false}
                  animate={{
                    x: xOffset,
                    scale: isCenter ? 1 : isVisible ? 0.88 : 0.7,
                    opacity: isVisible ? 1 : 0,
                    zIndex: isCenter ? 30 : isVisible ? 10 : 0,
                    pointerEvents: isVisible ? "auto" : "none",
                  }}
                  whileHover={
                    isCenter
                      ? { y: -6, transition: { duration: 0.25, ease: "easeOut" } }
                      : { scale: 0.91, transition: { duration: 0.2, ease: "easeOut" } }
                  }
                  transition={{
                    duration: 0.5,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  onClick={() => {
                    if (!isCenter && isVisible) {
                      goToSlide(index);
                    }
                  }}
                  drag={isCenter ? "x" : false}
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.2}
                  onDragEnd={(_, info) => {
                    if (info.offset.x < -40) {
                      handleUserInteraction();
                      nextSlide();
                    } else if (info.offset.x > 40) {
                      handleUserInteraction();
                      prevSlide();
                    }
                  }}
                >
                  {/* Highlight Bar on Top */}
                  {item.highlight && (
                    <div className="absolute top-0 inset-x-0 h-1 rounded-t-3xl bg-gradient-to-r from-accent via-accent-hover to-accent" />
                  )}

                  {/* Thumbnail / Certificate Image Container */}
                  <div className="relative w-full h-40 sm:h-48 rounded-2xl overflow-hidden mb-4 bg-elevated border border-border-strong flex items-center justify-center group/img">
                    {item.certificate ? (
                      <img
                        src={item.certificate}
                        alt={`${item.title} certificate`}
                        className="w-full h-full object-cover object-center transition-transform duration-500 group-hover/img:scale-105"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-accent/15 via-elevated to-accent/5 flex flex-col items-center justify-center p-4 text-center relative overflow-hidden">
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/10 text-accent mb-2 shadow-inner">
                          <Icon size={24} />
                        </div>
                        <span className="text-xs font-bold text-text-tertiary uppercase tracking-wider">
                          Official Distinction
                        </span>
                      </div>
                    )}

                    {/* Expand Certificate Hover Overlay */}
                    {item.certificate && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (item.certificate) openCertModal(item.certificate);
                        }}
                        className="absolute inset-0 bg-black/50 opacity-0 group-hover/img:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2 text-white text-xs font-bold cursor-pointer"
                      >
                        Expand Certificate
                      </button>
                    )}
                  </div>

                  {/* Main Title & Rank */}
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-lg sm:text-xl font-extrabold text-text-primary truncate">
                          {item.title}
                        </h3>
                        {item.rank && (
                          <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-accent/10 text-accent border border-accent/20">
                            {item.rank}
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-semibold text-accent mt-0.5">{item.event}</p>
                    </div>

                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent shadow-sm">
                      <Icon size={18} />
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-sm sm:text-base text-text-secondary leading-relaxed line-clamp-3 mb-4">
                    {item.description}
                  </p>

                  {/* Footer Info */}
                  <div className="flex items-center justify-between pt-3 border-t border-border-strong text-sm">
                    <span className="font-mono text-text-tertiary font-semibold">{item.year}</span>
                    {item.certificate ? (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (item.certificate) openCertModal(item.certificate);
                        }}
                        className="inline-flex items-center gap-1.5 font-bold text-accent hover:text-accent-hover transition-colors cursor-pointer group/link"
                      >
                        View Certificate{" "}
                        <ExternalLink
                          size={14}
                          className="transition-transform group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5"
                        />
                      </button>
                    ) : (
                      <span className="text-xs font-semibold text-text-tertiary/80">Verified Distinction</span>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Counter Indicator */}
        <div className="mt-6 text-center text-xs font-mono text-text-tertiary font-semibold">
          Certificate <span className="font-bold text-text-primary">{activeIndex + 1}</span> of{" "}
          <span>{total}</span>
        </div>
      </Container>

      {/* ─── CERTIFICATE FULL-SCREEN PREVIEW MODAL ─────────────────────────── */}
      <AnimatePresence>
        {previewCert && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCertModal}
          >
            <motion.div
              className="relative max-w-4xl w-full max-h-[90vh] bg-surface rounded-2xl p-3 overflow-hidden border border-border shadow-2xl"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={closeCertModal}
                className="absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white hover:bg-accent transition-colors cursor-pointer"
                aria-label="Close certificate preview"
              >
                <X size={18} />
              </button>
              <img
                src={previewCert}
                alt="Certificate full view"
                className="w-full h-auto max-h-[82vh] object-contain rounded-xl"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
