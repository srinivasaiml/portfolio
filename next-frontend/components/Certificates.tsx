"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import {
  ArrowDown,
  Award,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
} from "lucide-react";
import { SmearCarousel, type SmearItem } from "@/components/ui/smear-carousel";
import { useTheme } from "./ThemeProvider";

interface CertificateItem extends SmearItem {
  issuer: string;
  date: string;
  skills: string[];
  description: string;
  url: string;
}

const CERTIFICATE_DATA: CertificateItem[] = [
  {
    title: "HackerRank Certification",
    issuer: "HackerRank",
    caption: "HackerRank · 2025",
    alt: "HackerRank Certification in Algorithms and Data Structures",
    src: "https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?q=80&w=1920&auto=format&fit=crop",
    url: "https://www.hackerrank.com/certificates/a67a507bbd1a",
    date: "2025",
    skills: ["Algorithms", "Data Structures"],
    description:
      "Validated proficiency in complex algorithmic problem solving and advanced data structure implementations through rigorous technical assessments.",
  },
  {
    title: "Great Learning Data Science",
    issuer: "Great Learning",
    caption: "Great Learning · 2024",
    alt: "Great Learning Data Science and Machine Learning Certification",
    src: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=1920",
    url: "https://drive.google.com/file/d/1VMkkM0XFqum1I4sv552KuY4PzFNPlCMb/view?usp=sharing",
    date: "2024",
    skills: ["Python", "Machine Learning"],
    description:
      "Mastered fundamental data science methodologies including predictive modeling, statistical analysis, and machine learning pipeline development.",
  },
  {
    title: "Competitive Programming",
    issuer: "CodeChef",
    caption: "CodeChef · 2024",
    alt: "CodeChef Competitive Programming Certification",
    src: "https://images.unsplash.com/photo-1555421689-491a97ff2040?q=80&w=1920&auto=format&fit=crop",
    url: "#",
    date: "2024",
    skills: ["Logic", "Optimization"],
    description:
      "Demonstrated competitive problem-solving skills and optimized code efficiency through participation in high-level programming challenges.",
  },
  {
    title: "Enterprise Solutions",
    issuer: "Infosys",
    caption: "Infosys · 2023",
    alt: "Infosys Enterprise Solutions and Agile Certification",
    src: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=1920",
    url: "https://drive.google.com/file/d/1fQEyayq5imG44u7ht03QBnXhdr3Fa60y/view?usp=sharing",
    date: "2023",
    skills: ["Java", "Agile Methods"],
    description:
      "Successfully completed enterprise solutions training, focusing on agile methodologies and scalable software architecture principles.",
  },
  {
    title: "Computer Science Intro",
    issuer: "EdX",
    caption: "EdX · 2023",
    alt: "EdX Introduction to Computer Science Certification",
    src: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&q=80&w=1920",
    url: "https://drive.google.com/file/d/1JibIVO86o-5LLU3J5wcjbdEFQzdXG93H/view?usp=sharing",
    date: "2023",
    skills: ["Python", "CS Theory"],
    description:
      "Acquired a solid foundation in computer science theory and practical application using Python, backed by academic excellence.",
  },
];

export default function Certificates() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const sectionRef = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [mounted, setMounted] = useState(false);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    setProgress(latest);
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  const scrollToCertificate = useCallback((index: number) => {
    const section = sectionRef.current;
    if (!section) return;
    const maxIndex = Math.max(1, CERTIFICATE_DATA.length - 1);
    const clamped = Math.max(0, Math.min(CERTIFICATE_DATA.length - 1, index));
    const rect = section.getBoundingClientRect();
    const sectionTop = window.scrollY + rect.top;
    const scrollable = Math.max(0, section.offsetHeight - window.innerHeight);
    const targetY = sectionTop + (clamped / maxIndex) * scrollable;

    const lenis = (window as unknown as { lenis?: { scrollTo: (t: number | string, o?: Record<string, unknown>) => void } }).lenis;
    if (lenis) {
      lenis.scrollTo(targetY, {
        duration: 1.0,
        easing: (t: number) => 1 - Math.pow(1 - t, 3),
      });
    } else {
      window.scrollTo({ top: targetY, behavior: "smooth" });
    }
  }, []);

  const scrollToContact = useCallback(() => {
    const lenis = (window as unknown as { lenis?: { scrollTo: (t: number | string, o?: Record<string, unknown>) => void } }).lenis;
    if (lenis) {
      lenis.scrollTo("#contact", {
        offset: -80,
        duration: 1.4,
        easing: (t: number) => 1 - Math.pow(1 - t, 3),
      });
    } else {
      document.getElementById("contact")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  const handleActiveChange = useCallback((index: number) => {
    setActiveIndex(index);
  }, []);

  const activeCert = CERTIFICATE_DATA[activeIndex] ?? CERTIFICATE_DATA[0];
  const isComplete = activeIndex === CERTIFICATE_DATA.length - 1 || progress >= 0.96;

  return (
    <section
      id="certificates"
      ref={sectionRef}
      style={{ height: `${CERTIFICATE_DATA.length * 76 + 60}vh` }}
      className={`relative transition-colors duration-500 ${
        isDark ? "bg-black text-white" : "bg-white text-slate-900"
      }`}
    >
      {/* Sticky full-screen stage: flex column keeps title above and details below with clear distance from the cards */}
      <div className="sticky top-0 h-svh w-full flex flex-col justify-between overflow-hidden pt-16 md:pt-20 pb-4 md:pb-6">
        {/* Background Ambience */}
        <div
          aria-hidden="true"
          className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-[1200px] h-[380px] bg-violet-600/10 dark:bg-violet-900/20 blur-[130px] rounded-full pointer-events-none"
        />

        {/* Section Header — strictly above the carousel */}
        <div className="relative z-20 shrink-0 flex flex-col items-center px-4 pb-3 md:pb-4 text-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 mb-1.5 rounded-full border border-violet-500/20 bg-violet-500/5 text-violet-600 dark:text-violet-400 text-[10px] font-bold tracking-[0.2em] uppercase">
            <Award className="w-3 h-3" />
            <span>Accreditation</span>
          </div>

          <div className="relative flex justify-center items-center py-1">
            <span
              aria-hidden="true"
              className="absolute text-[2.75rem] md:text-[4rem] font-bold text-slate-200/65 dark:text-zinc-800/60 select-none z-0 tracking-tighter whitespace-nowrap pointer-events-none"
              style={{ fontFamily: "'Brush Script MT', 'Caveat', 'Dancing Script', var(--font-playfair), cursive" }}
            >
              Certificates
            </span>
            <h2 className="relative z-10 text-2xl sm:text-3xl md:text-5xl font-black tracking-tighter uppercase text-slate-900 dark:text-white leading-none">
              CERTIFICATES<span className="text-violet-500">.</span>
            </h2>
          </div>

          <p className="relative z-10 mt-1.5 max-w-xl text-zinc-500 dark:text-zinc-400 font-mono text-[10px] md:text-xs uppercase tracking-widest">
            Scroll through every credential to continue
          </p>
        </div>

        {/* WebGL Smear Carousel — occupies full middle space between header and details without overlap */}
        <div className="relative z-10 flex-1 min-h-0 w-full">
          {mounted ? (
            <SmearCarousel
              items={CERTIFICATE_DATA}
              smear={0.38}
              flare={0.28}
              depth={0.18}
              spacing={1.12}
              radius={18}
              progress={progress}
              showOverlay={false}
              cardHeightRatio={0.82}
              cardAspect={1.65}
              cardMaxWidthRatio={0.62}
              onActiveChange={handleActiveChange}
              onSelectIndex={scrollToCertificate}
              className="h-full w-full"
            />
          ) : (
            <div className="h-full w-full bg-white dark:bg-black" />
          )}
        </div>

        {/* Active Certificate Details & Scroll Progress Controls — strictly below the carousel */}
        <div className="relative z-20 shrink-0 pt-3 md:pt-4">
          <div className="max-w-4xl w-full mx-auto px-4 md:px-6">
            <div className="flex flex-col items-center text-center">
              <div className="flex flex-wrap items-center justify-center gap-2 mb-1.5">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-[10px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
                  {activeCert.issuer}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                  <Calendar className="w-3 h-3" />
                  {activeCert.date}
                </span>
                {activeCert.skills.map((skill) => (
                  <span
                    key={skill}
                    className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100/80 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-[10px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider"
                  >
                    <CheckCircle2 className="w-2.5 h-2.5 text-violet-500" />
                    {skill}
                  </span>
                ))}
              </div>

              <motion.h3
                key={activeCert.title}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="text-lg sm:text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-white"
              >
                {activeCert.title}
              </motion.h3>

              <p className="mt-1 max-w-xl text-xs sm:text-sm text-slate-600 dark:text-zinc-400 line-clamp-1 sm:line-clamp-2">
                {activeCert.description}
              </p>

              {/* Controls Row: Arrows, Progress Dots, Credential & Contact Buttons */}
              <div className="mt-2.5 flex flex-wrap items-center justify-center gap-3 w-full">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => scrollToCertificate(activeIndex - 1)}
                    disabled={activeIndex === 0}
                    aria-label="Previous certificate"
                    className="p-1.5 sm:p-2 rounded-full border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 hover:border-violet-500/50 disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <div className="flex items-center gap-1.5 px-2">
                    {CERTIFICATE_DATA.map((cert, i) => (
                      <button
                        key={cert.title}
                        type="button"
                        onClick={() => scrollToCertificate(i)}
                        aria-label={`Show ${cert.title}`}
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                          i === activeIndex
                            ? "w-6 bg-violet-600 dark:bg-violet-400"
                            : "w-1.5 bg-slate-300 dark:bg-zinc-700 hover:bg-violet-400/70"
                        }`}
                      />
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => scrollToCertificate(activeIndex + 1)}
                    disabled={activeIndex === CERTIFICATE_DATA.length - 1}
                    aria-label="Next certificate"
                    className="p-1.5 sm:p-2 rounded-full border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 hover:border-violet-500/50 disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <span className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                  {String(activeIndex + 1).padStart(2, "0")} / {String(CERTIFICATE_DATA.length).padStart(2, "0")}
                </span>

                {activeCert.url && activeCert.url !== "#" && (
                  <a
                    href={activeCert.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-900 hover:bg-violet-600 dark:bg-white dark:hover:bg-violet-400 text-white dark:text-slate-900 text-[11px] font-bold uppercase tracking-wider transition-colors"
                  >
                    <span>View Credential</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}

                {isComplete && (
                  <button
                    type="button"
                    onClick={scrollToContact}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-violet-500/40 bg-violet-500/10 hover:bg-violet-500/20 text-violet-700 dark:text-violet-300 text-[11px] font-bold uppercase tracking-wider transition-colors"
                  >
                    <span>Next: Contact</span>
                    <ArrowDown className="w-3 h-3 animate-bounce" />
                  </button>
                )}
              </div>

              {/* Smooth Scroll Progress Track */}
              <div className="mt-2.5 w-56 sm:w-72 h-1 rounded-full bg-slate-200 dark:bg-zinc-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-violet-500 to-indigo-500 transition-[width] duration-150 ease-out"
                  style={{ width: `${Math.round(Math.max(0.04, progress) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
