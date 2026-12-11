"use client";

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter, usePathname } from 'next/navigation';
import { useTheme } from './ThemeProvider';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { Dancing_Script } from 'next/font/google';

const dancingScript = Dancing_Script({
  subsets: ["latin"],
  weight: ["400", "700"],
});

const NAV_ITEMS = [
  { name: 'Home', path: '#home' },
  { name: 'Skills', path: '#skills' },
  { name: 'Projects', path: '#projects' },
  { name: 'Certificates', path: '#certificates' },
  { name: 'Contact', path: '#contact' },
];

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (path: string, closeMobile = false) => {
    if (closeMobile) setIsOpen(false);
    if (path.startsWith('#')) {
      const lenis = (window as unknown as { lenis?: { scrollTo: (t: string, o?: Record<string, unknown>) => void } }).lenis;
      if (lenis) {
        // Give mobile drawer time to animate out before scrolling
        const delay = closeMobile ? 120 : 0;
        setTimeout(() => {
          lenis.scrollTo(path, {
            offset: -80,          // clear the fixed navbar
            duration: 1.4,
            easing: (t: number) => 1 - Math.pow(1 - t, 3), // iOS cubic ease-out
          });
        }, delay);
      } else {
        const element = document.getElementById(path.substring(1));
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    } else {
      router.push(path);
    }
  };

  const [activePath, setActivePath] = useState('#home');

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);

      // Determine active section based on scroll position
      const sections = NAV_ITEMS.map(item => item.path.substring(1));
      let currentSection = sections[0];

      for (const section of sections) {
        const element = document.getElementById(section);
        if (element) {
          const rect = element.getBoundingClientRect();
          if (rect.top <= 100) {
            currentSection = section;
          }
        }
      }
      setActivePath(`#${currentSection}`);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const activeIndex = NAV_ITEMS.findIndex(item => item.path === activePath);

  // Measure real label positions for accurate indicator placement
  const pillContainerRef = useRef<HTMLDivElement>(null);
  const labelRefs = useRef<(HTMLLabelElement | null)[]>([]);
  const [indicator, setIndicator] = useState({ left: 6, width: 0 });

  useEffect(() => {
    const update = () => {
      const container = pillContainerRef.current;
      const label = labelRefs.current[activeIndex >= 0 ? activeIndex : 0];
      if (container && label) {
        const cRect = container.getBoundingClientRect();
        const lRect = label.getBoundingClientRect();
        setIndicator({ left: lRect.left - cRect.left, width: lRect.width });
      }
    };
    // Small delay so DOM settles before measuring
    const t = setTimeout(update, 50);
    window.addEventListener('resize', update);
    return () => { clearTimeout(t); window.removeEventListener('resize', update); };
  }, [activeIndex, pathname]);

  return (
    <motion.nav
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: 'easeOut' }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled
        ? 'bg-white/70 dark:bg-black/40 backdrop-blur-2xl shadow-lg border-b border-white/20 dark:border-white/5'
        : 'bg-transparent'
        }`}
    >
      <div className="w-full px-3 sm:px-4 md:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 md:h-20">
          {/* Logo */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => router.push('/')}
            className="cursor-pointer group z-50 shrink-0"
          >
            <div className="relative">
              <span className={`text-3xl sm:text-4xl md:text-5xl ${dancingScript.className} font-bold tracking-tight bg-linear-to-r from-orange-400 via-pink-500 to-violet-500 bg-clip-text text-transparent drop-shadow-sm dark:drop-shadow-[0_2px_10px_rgba(236,72,153,0.3)]`}>
                P. Srinivas
              </span>
              <motion.div
                className="h-0.5 bg-linear-to-r from-orange-500 via-pink-500 to-violet-500 origin-left mt-1"
                initial={{ scaleX: 0 }}
                whileHover={{ scaleX: 1 }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </motion.div>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-12">
            <div className="pill-radio-container" ref={pillContainerRef}>
              {NAV_ITEMS.map((item, idx) => (
                <React.Fragment key={item.path}>
                  <input
                    type="radio"
                    name="nav"
                    id={`nav-${idx}`}
                    className="hidden"
                    checked={activePath === item.path}
                    onChange={() => handleNavClick(item.path)}
                  />
                  <label
                    htmlFor={`nav-${idx}`}
                    ref={(el) => { labelRefs.current[idx] = el; }}
                  >
                    {item.name}
                  </label>
                </React.Fragment>
              ))}
              {/* Indicator tracks the real DOM position of the active label */}
              <div
                className="pill-indicator"
                style={{
                  left: `${indicator.left}px`,
                  width: `${indicator.width}px`,
                }}
              />
            </div>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              suppressHydrationWarning
              className="relative inline-flex h-9 w-16 shrink-0 items-center rounded-full border border-slate-200 dark:border-white/15 bg-slate-100/90 dark:bg-zinc-900/90 p-1 shadow-inner transition-colors duration-300 hover:border-violet-500/50 hover:scale-105 cursor-pointer"
            >
              <span className="flex w-full items-center justify-between px-1.5">
                <Sun className="h-3.5 w-3.5 text-amber-500" />
                <Moon className="h-3.5 w-3.5 text-violet-400" />
              </span>
              <span
                className={`absolute left-1 flex h-7 w-7 items-center justify-center rounded-full shadow-md transition-all duration-300 ${
                  theme === 'dark'
                    ? 'translate-x-7 bg-violet-600 text-white'
                    : 'translate-x-0 bg-white text-amber-500'
                }`}
              >
                {theme === 'dark' ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
              </span>
            </button>
          </div>

          {/* Mobile Right Controls */}
          <div className="lg:hidden flex items-center gap-2 z-50 shrink-0 ml-auto">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              suppressHydrationWarning
              className="relative inline-flex h-8 w-14 shrink-0 items-center rounded-full border border-slate-200 dark:border-white/15 bg-slate-100/90 dark:bg-zinc-900/90 p-1 shadow-inner transition-colors duration-300 cursor-pointer"
            >
              <span className="flex w-full items-center justify-between px-1">
                <Sun className="h-3 w-3 text-amber-500" />
                <Moon className="h-3 w-3 text-violet-400" />
              </span>
              <span
                className={`absolute left-1 flex h-6 w-6 items-center justify-center rounded-full shadow-md transition-all duration-300 ${
                  theme === 'dark'
                    ? 'translate-x-6 bg-violet-600 text-white'
                    : 'translate-x-0 bg-white text-amber-500'
                }`}
              >
                {theme === 'dark' ? <Moon className="h-3 w-3" /> : <Sun className="h-3 w-3" />}
              </span>
            </button>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-1.5 text-foreground/80 hover:text-foreground hover:bg-black/5 dark:hover:bg-white/10 rounded-full transition-colors shrink-0"
              aria-label="Toggle Menu"
            >
              {isOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/40 dark:bg-black/60 backdrop-blur-sm z-40 lg:hidden"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 bottom-0 w-[300px] bg-white/95 dark:bg-[#08021a]/95 backdrop-blur-2xl border-l border-black/5 dark:border-white/10 z-50 lg:hidden shadow-2xl flex flex-col p-8 pt-28"
            >
              <div className="flex flex-col gap-2">
                {NAV_ITEMS.map((item, idx) => (
                  <motion.button
                    key={item.path}
                    initial={{ x: 20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: idx * 0.1 }}
                    onClick={() => handleNavClick(item.path, true)}
                    className={`text-left px-4 py-3 rounded-2xl text-xl font-semibold transition-all ${activePath === item.path
                      ? 'bg-linear-to-r from-orange-500/10 to-violet-500/10 dark:from-orange-500/20 dark:to-violet-500/20 text-violet-600 dark:text-violet-400'
                      : 'text-foreground/70 hover:bg-black/5 dark:hover:bg-white/5 hover:text-foreground'
                      }`}
                  >
                    {item.name}
                  </motion.button>
                ))}
              </div>
              <div className="mt-auto pt-8 border-t border-black/10 dark:border-white/10">
                <p className={`text-foreground/40 ${dancingScript.className} font-bold text-4xl tracking-tight`}>P. Srinivas</p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.nav>
  );
};

export default Navbar;
