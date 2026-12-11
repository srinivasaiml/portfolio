"use client";

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
    AlertCircle,
    ArrowRight,
    Check,
    CheckCheck,
    CheckCircle,
    ChevronRight,
    Copy,
    ExternalLink,
    Globe,
    Loader2,
    Mail,
    MapPin,
    MessageCircle,
    PenLine,
    Phone,
    Send,
    User,
    Zap,
} from 'lucide-react';
import { FaGithub, FaLinkedin } from 'react-icons/fa';
import { useTheme } from './ThemeProvider';

interface ChatPreviewItem {
    id: string;
    sender: 'visitor' | 'owner';
    name: string;
    avatar: string;
    text: string;
    time: string;
    rotate: number;
}

interface RecentContactPayload {
    id: string;
    name: string;
    message: string;
    createdAt: string;
}

function getInitials(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return 'V';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

const AVATAR_GRADIENTS = [
    'from-[#ff6a45] to-[#f59e0b] shadow-orange-500/25',
    'from-[#10b981] to-[#14b8a6] shadow-teal-500/25',
    'from-[#8b5cf6] to-[#6366f1] shadow-violet-500/25',
];

const INITIAL_CHAT_PREVIEW: ChatPreviewItem[] = [
    {
        id: 'msg-1',
        sender: 'visitor',
        name: 'Aarav',
        avatar: AVATAR_GRADIENTS[0],
        text: "Hey! 👋 Let's build something great...",
        time: '9:40 AM',
        rotate: -1,
    },
    {
        id: 'msg-2',
        sender: 'owner',
        name: 'Srinivas',
        avatar: AVATAR_GRADIENTS[1],
        text: "Sure! I'm here to help.",
        time: '9:41 AM',
        rotate: 0.75,
    },
    {
        id: 'msg-3',
        sender: 'visitor',
        name: 'Meera',
        avatar: AVATAR_GRADIENTS[2],
        text: 'Awesome! 🚀 Excited to collaborate.',
        time: '9:42 AM',
        rotate: -0.75,
    },
];

function formatBubbleTime(dateInput?: string): string {
    const d = dateInput ? new Date(dateInput) : new Date();
    if (Number.isNaN(d.getTime())) return 'Just now';
    return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

function mapRecentToChat(recent: RecentContactPayload[]): ChatPreviewItem[] {
    if (!recent.length) return INITIAL_CHAT_PREVIEW;
    const mapped: ChatPreviewItem[] = recent.slice(0, 3).map((entry, idx) => ({
        id: entry.id,
        sender: idx === 1 ? 'owner' : 'visitor',
        name: entry.name || 'Visitor',
        avatar: AVATAR_GRADIENTS[idx % AVATAR_GRADIENTS.length],
        text: entry.message,
        time: formatBubbleTime(entry.createdAt),
        rotate: idx === 0 ? -1 : idx === 1 ? 0.75 : -0.75,
    }));
    if (mapped.length < 3) {
        return [...mapped, ...INITIAL_CHAT_PREVIEW.slice(mapped.length)];
    }
    return mapped;
}

const Contact = () => {
    const { theme } = useTheme();
    const isDark = theme === 'dark';
    const nameInputRef = useRef<HTMLInputElement>(null);

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        message: '',
    });

    const [chatItems, setChatItems] = useState<ChatPreviewItem[]>(INITIAL_CHAT_PREVIEW);
    const [isLiveFeed, setIsLiveFeed] = useState(false);
    const [copiedField, setCopiedField] = useState<'email' | 'phone' | null>(null);
    const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
    const [responseMessage, setResponseMessage] = useState('');

    const apiBaseUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000').replace(/\/$/, '');

    const fetchRecentMessages = useCallback(async () => {
        try {
            const res = await fetch(`${apiBaseUrl}/api/contact/recent?limit=3`, {
                cache: 'no-store',
            });
            if (!res.ok) return;
            const json = await res.json();
            if (json?.success && Array.isArray(json.data)) {
                setIsLiveFeed(json.data.length > 0);
                if (json.data.length > 0) {
                    setChatItems(mapRecentToChat(json.data));
                }
            }
        } catch {
            // Keep default preview if backend is offline
        }
    }, [apiBaseUrl]);

    useEffect(() => {
        const kickoff = window.setTimeout(() => {
            void fetchRecentMessages();
        }, 0);
        const intervalId = window.setInterval(() => {
            if (!document.hidden) {
                void fetchRecentMessages();
            }
        }, 15000);
        return () => {
            window.clearTimeout(kickoff);
            window.clearInterval(intervalId);
        };
    }, [fetchRecentMessages]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleCopy = async (value: string, field: 'email' | 'phone') => {
        try {
            await navigator.clipboard.writeText(value);
            setCopiedField(field);
            setTimeout(() => setCopiedField(null), 1800);
        } catch {
            // Clipboard unavailable
        }
    };

    const focusContactForm = () => {
        nameInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(() => nameInputRef.current?.focus(), 350);
    };

    const scrollToPortfolio = (e: React.MouseEvent<HTMLAnchorElement>) => {
        e.preventDefault();
        const lenis = (window as unknown as { lenis?: { scrollTo: (t: string | number, o?: Record<string, unknown>) => void } }).lenis;
        if (lenis) {
            lenis.scrollTo('#home', {
                offset: 0,
                duration: 1.4,
                easing: (t: number) => 1 - Math.pow(1 - t, 3),
            });
        } else {
            document.getElementById('home')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setStatus('submitting');

        const API_URL = `${apiBaseUrl}/api/contact`;

        const trimmedName = formData.name.trim();
        const trimmedMessage = formData.message.trim();
        const nameParts = trimmedName.split(/\s+/);
        const firstName = nameParts[0] || 'Visitor';
        const lastName = nameParts.slice(1).join(' ') || '-';

        const payload = {
            firstName,
            lastName,
            email: formData.email.trim(),
            subject: 'Portfolio Contact',
            message: trimmedMessage,
        };

        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            });

            const data = await response.json();

            if (response.ok && data.success) {
                setStatus('success');
                setResponseMessage(data.message || 'Message sent successfully!');
                const savedName = data?.data?.name || trimmedName || firstName;
                const savedMessage = data?.data?.message || trimmedMessage;
                const savedTime = formatBubbleTime(data?.data?.createdAt);
                setIsLiveFeed(true);
                setChatItems((prev) => [
                    {
                        id: data?.data?.id || `sent-${Date.now()}`,
                        sender: 'visitor',
                        name: savedName,
                        avatar: AVATAR_GRADIENTS[0],
                        text: savedMessage,
                        time: savedTime,
                        rotate: -1,
                    },
                    ...prev.slice(0, 2).map((item, idx) => ({
                        ...item,
                        sender: idx === 0 ? ('owner' as const) : ('visitor' as const),
                        avatar: AVATAR_GRADIENTS[(idx + 1) % AVATAR_GRADIENTS.length],
                        rotate: idx === 0 ? 0.75 : -0.75,
                    })),
                ]);
                void fetchRecentMessages();
                setFormData({ name: '', email: '', message: '' });
            } else {
                setStatus('error');
                setResponseMessage(data.message || 'Something went wrong. Please try again.');
            }
        } catch (error) {
            console.error('Submission error:', error);
            setStatus('error');
            setResponseMessage('Failed to connect to the server. Please check your connection.');
        } finally {
            setTimeout(() => {
                setStatus('idle');
                setResponseMessage('');
            }, 5000);
        }
    };

    return (
        <section
            id="contact"
            suppressHydrationWarning
            className={`relative pt-14 md:pt-18 pb-20 md:pb-24 transition-colors duration-500 overflow-x-clip ${
                isDark
                    ? 'bg-[#050608] text-white'
                    : 'bg-gradient-to-br from-[#e2faf5] via-[#f6f7fb] to-[#ffece5] text-slate-900'
            }`}
        >
            {/* Ambient Mesh Blobs & Bottom Wave */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
                <div
                    className={`absolute -top-24 -left-24 w-[480px] h-[480px] rounded-full blur-[120px] ${
                        isDark ? 'bg-emerald-500/15' : 'bg-teal-300/45'
                    }`}
                />
                <div
                    className={`absolute -top-20 -right-24 w-[500px] h-[500px] rounded-full blur-[130px] ${
                        isDark ? 'bg-orange-500/12' : 'bg-rose-300/40'
                    }`}
                />
                <div
                    className={`absolute bottom-0 left-1/4 w-[540px] h-[340px] rounded-full blur-[120px] ${
                        isDark ? 'bg-teal-500/12' : 'bg-emerald-300/40'
                    }`}
                />
                <div
                    className={`absolute bottom-0 right-1/4 w-[520px] h-[340px] rounded-full blur-[120px] ${
                        isDark ? 'bg-coral-500/10 bg-orange-500/12' : 'bg-orange-300/40'
                    }`}
                />

                {/* Floating decorative orbs & glass paper-plane badge */}
                <motion.div
                    animate={{ y: [0, -10, 0], rotate: [-10, -6, -10] }}
                    transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                    className={`hidden md:flex absolute top-20 left-[7%] w-16 h-16 rounded-2xl items-center justify-center backdrop-blur-xl border shadow-xl ${
                        isDark
                            ? 'bg-emerald-500/20 border-emerald-400/30 text-emerald-300'
                            : 'bg-gradient-to-br from-teal-300/70 to-emerald-400/60 border-white/70 text-white shadow-teal-500/20'
                    }`}
                >
                    <Send className="w-7 h-7" />
                </motion.div>

                <motion.div
                    animate={{ y: [0, 8, 0] }}
                    transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
                    className="hidden lg:block absolute top-14 right-[20%] w-4 h-4 rounded-full bg-gradient-to-br from-pink-400 to-rose-400 opacity-75 blur-[0.5px]"
                />
                <motion.div
                    animate={{ y: [0, -9, 0] }}
                    transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut', delay: 1.1 }}
                    className="hidden lg:block absolute top-36 right-[8%] w-7 h-7 rounded-full bg-gradient-to-br from-teal-400 via-violet-400 to-pink-400 opacity-80 shadow-lg"
                />
                <motion.div
                    animate={{ y: [0, 7, 0] }}
                    transition={{ duration: 6.2, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
                    className="hidden lg:block absolute top-[44%] left-[3%] w-5 h-5 rounded-full bg-gradient-to-br from-teal-300 to-emerald-500 opacity-70 shadow-md"
                />
            </div>

            <div className="max-w-6xl mx-auto px-5 sm:px-8 lg:px-10 relative z-10">
                {/* Centered Top Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="text-center max-w-2xl mx-auto mb-10 md:mb-12"
                >
                    <div
                        className={`inline-flex items-center gap-2 px-3.5 py-1 rounded-full border text-xs font-semibold tracking-wide mb-4 backdrop-blur-md shadow-xs ${
                            isDark
                                ? 'bg-white/5 border-white/15 text-zinc-200'
                                : 'bg-white/75 border-white/80 text-slate-700'
                        }`}
                    >
                        <span className="w-2 h-2 rounded-full bg-[#ff6a45] shadow-[0_0_8px_#ff6a45]" />
                        <span>Let&apos;s Connect</span>
                    </div>

                    <h2 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight leading-none mb-3">
                        <span className={isDark ? 'text-white' : 'text-slate-900'}>Contact </span>
                        <span className="bg-gradient-to-r from-[#ff7a59] via-[#f59e0b] to-[#14b8a6] bg-clip-text text-transparent">
                            Me.
                        </span>
                    </h2>

                    <p className={`text-sm sm:text-base leading-relaxed ${isDark ? 'text-zinc-400' : 'text-slate-600'}`}>
                        I&apos;m always open to discussing new projects, creative ideas, or opportunities to be part of your vision. Let&apos;s create something amazing together!
                    </p>
                </motion.div>

                {/* Middle 2-Column Split: Left (Get in Touch + Cards + Map) | Right (Frosted Glass 3-Field Form) */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
                    {/* Left Column */}
                    <motion.div
                        initial={{ opacity: 0, x: -30 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.7 }}
                        className="lg:col-span-5 flex flex-col"
                    >
                        <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-2">
                            <span className={isDark ? 'text-white' : 'text-slate-900'}>Get in </span>
                            <span className="bg-gradient-to-r from-[#ff6a45] via-[#fb923c] to-[#10b981] bg-clip-text text-transparent">
                                Touch
                            </span>
                        </h3>
                        <p className={`text-sm leading-relaxed mb-5 max-w-sm ${isDark ? 'text-zinc-400' : 'text-slate-600'}`}>
                            Whether you have a project, a question, or just want to say hi — I&apos;d love to hear from you.
                        </p>

                        {/* 3 Contact Info Glass Cards */}
                        <div className="space-y-3 mb-6">
                            {/* Email Me */}
                            <div
                                className={`group flex items-center justify-between gap-3 rounded-2xl px-4 py-3 border backdrop-blur-xl transition-all ${
                                    isDark
                                        ? 'bg-zinc-900/65 border-white/10 hover:border-emerald-500/40'
                                        : 'bg-white/75 border-white/90 shadow-sm hover:shadow-md hover:border-teal-300/70'
                                }`}
                            >
                                <a href="mailto:psrinivas9381@gmail.com" className="flex items-center gap-3 min-w-0 flex-1">
                                    <div className="w-10 h-10 shrink-0 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 text-white flex items-center justify-center shadow-md shadow-teal-500/25">
                                        <Mail className="w-4 h-4" />
                                    </div>
                                    <div className="min-w-0">
                                        <p className={`text-[11px] font-semibold ${isDark ? 'text-zinc-400' : 'text-slate-500'}`}>
                                            Email Me
                                        </p>
                                        <p className={`text-xs sm:text-sm font-bold truncate ${isDark ? 'text-white' : 'text-slate-900'}`}>
                                            psrinivas9381@gmail.com
                                        </p>
                                    </div>
                                </a>
                                <button
                                    type="button"
                                    onClick={() => handleCopy('psrinivas9381@gmail.com', 'email')}
                                    aria-label="Copy email address"
                                    className={`p-2 rounded-lg transition-colors cursor-pointer ${
                                        isDark ? 'text-zinc-400 hover:bg-white/10 hover:text-white' : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
                                    }`}
                                >
                                    {copiedField === 'email' ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                                </button>
                            </div>

                            {/* Call Me */}
                            <div
                                className={`group flex items-center justify-between gap-3 rounded-2xl px-4 py-3 border backdrop-blur-xl transition-all ${
                                    isDark
                                        ? 'bg-zinc-900/65 border-white/10 hover:border-teal-500/40'
                                        : 'bg-white/75 border-white/90 shadow-sm hover:shadow-md hover:border-teal-300/70'
                                }`}
                            >
                                <a href="tel:+917901014143" className="flex items-center gap-3 min-w-0 flex-1">
                                    <div className="w-10 h-10 shrink-0 rounded-xl bg-gradient-to-br from-teal-400 to-cyan-500 text-white flex items-center justify-center shadow-md shadow-cyan-500/25">
                                        <Phone className="w-4 h-4" />
                                    </div>
                                    <div className="min-w-0">
                                        <p className={`text-[11px] font-semibold ${isDark ? 'text-zinc-400' : 'text-slate-500'}`}>
                                            Call Me
                                        </p>
                                        <p className={`text-xs sm:text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                                            +91 7901014143
                                        </p>
                                    </div>
                                </a>
                                <button
                                    type="button"
                                    onClick={() => handleCopy('+917901014143', 'phone')}
                                    aria-label="Copy phone number"
                                    className={`p-2 rounded-lg transition-colors cursor-pointer ${
                                        isDark ? 'text-zinc-400 hover:bg-white/10 hover:text-white' : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
                                    }`}
                                >
                                    {copiedField === 'phone' ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                                </button>
                            </div>

                            {/* Location */}
                            <div
                                className={`flex items-center justify-between gap-3 rounded-2xl px-4 py-3 border backdrop-blur-xl ${
                                    isDark
                                        ? 'bg-zinc-900/65 border-white/10'
                                        : 'bg-white/75 border-white/90 shadow-sm'
                                }`}
                            >
                                <div className="flex items-center gap-3 min-w-0">
                                    <div className="w-10 h-10 shrink-0 rounded-xl bg-gradient-to-br from-[#ff6a45] to-rose-500 text-white flex items-center justify-center shadow-md shadow-rose-500/25">
                                        <MapPin className="w-4 h-4" />
                                    </div>
                                    <div>
                                        <p className={`text-[11px] font-semibold ${isDark ? 'text-zinc-400' : 'text-slate-500'}`}>
                                            Location
                                        </p>
                                        <p className={`text-xs sm:text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                                            India
                                        </p>
                                    </div>
                                </div>
                                <ChevronRight className={`w-4 h-4 ${isDark ? 'text-zinc-500' : 'text-slate-400'}`} />
                            </div>
                        </div>

                        {/* World Map with India Pin */}
                        <div className="relative mt-1">
                            {/* eslint-disable-next-line @next/next/no-img-element -- static vector world map */}
                            <img
                                src="/world.svg"
                                alt="World Map"
                                className={`w-full select-none pointer-events-none ${
                                    isDark
                                        ? 'opacity-60 brightness-110 contrast-115 grayscale-[0.4]'
                                        : 'opacity-65 hue-rotate-140 saturate-150'
                                }`}
                            />
                            {/* Locator Marker - India */}
                            <div className="absolute top-[43%] left-[72.3%] -translate-x-1/2 -translate-y-1/2">
                                <div className="relative flex flex-col items-center">
                                    <div className="absolute bottom-full mb-2 flex flex-col items-center">
                                        <span className={`px-2.5 py-1 rounded-full bg-gradient-to-r from-[#ff6a45] to-teal-500 text-white text-[11px] font-black uppercase tracking-wider shadow-lg whitespace-nowrap ${
                                            isDark ? 'drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)]' : 'drop-shadow-[0_2px_4px_rgba(0,0,0,0.15)]'
                                        }`}>
                                            India
                                        </span>
                                    </div>
                                    <div className="relative w-5 h-5">
                                        <div className="absolute inset-0 bg-[#ff6a45] rounded-full animate-ping opacity-70" />
                                        <div className="relative w-5 h-5 bg-gradient-to-br from-[#ff6a45] to-teal-500 rounded-full border-2 border-white shadow-lg" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    {/* Right Column: Frosted Glass 3-Field Form Card */}
                    <motion.div
                        initial={{ opacity: 0, x: 30 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.7, delay: 0.1 }}
                        className="lg:col-span-7"
                    >
                        <div
                            className={`rounded-[32px] p-6 sm:p-8 border backdrop-blur-2xl relative overflow-hidden ${
                                isDark
                                    ? 'bg-zinc-900/65 border-white/10 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.65)]'
                                    : 'bg-white/70 border-white/90 shadow-[0_25px_60px_-15px_rgba(15,23,42,0.1)]'
                            }`}
                        >
                            {/* Card Header */}
                            <div className="flex items-center gap-3.5 mb-6">
                                <div className="w-12 h-12 shrink-0 rounded-2xl bg-gradient-to-br from-[#ff7a59] via-[#fb923c] to-[#14b8a6] text-white flex items-center justify-center shadow-lg shadow-orange-500/20">
                                    <MessageCircle className="w-6 h-6" />
                                </div>
                                <div>
                                    <h3 className={`text-xl sm:text-2xl font-extrabold tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
                                        Send a Message
                                    </h3>
                                    <p className={`text-xs sm:text-sm ${isDark ? 'text-zinc-400' : 'text-slate-500'}`}>
                                        Fill out the form below and I&apos;ll get back to you soon.
                                    </p>
                                </div>
                            </div>

                            {status === 'success' ? (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.94 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="flex flex-col items-center justify-center py-12 text-center"
                                >
                                    <div className="w-16 h-16 bg-emerald-500/15 rounded-full flex items-center justify-center mb-4">
                                        <CheckCircle className="text-emerald-500" size={34} />
                                    </div>
                                    <h4 className={`text-xl font-bold mb-1.5 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                                        Message Sent!
                                    </h4>
                                    <p className={`text-sm ${isDark ? 'text-zinc-400' : 'text-slate-600'}`}>{responseMessage}</p>
                                    <button
                                        type="button"
                                        onClick={() => setStatus('idle')}
                                        className="mt-6 text-sm font-bold text-teal-600 dark:text-teal-400 hover:underline cursor-pointer"
                                    >
                                        Send another message
                                    </button>
                                </motion.div>
                            ) : (
                                <form className="space-y-4" onSubmit={handleSubmit}>
                                    {status === 'error' && (
                                        <div className="bg-red-500/10 border border-red-500/30 p-3.5 rounded-xl flex items-center gap-2.5 text-red-600 dark:text-red-400 text-xs sm:text-sm">
                                            <AlertCircle size={16} />
                                            <span>{responseMessage}</span>
                                        </div>
                                    )}

                                    {/* 2-Column Top Row: Name + Email */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="relative">
                                            <label htmlFor="contact-name" className="sr-only">
                                                Your Name
                                            </label>
                                            <User
                                                className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${
                                                    isDark ? 'text-zinc-500' : 'text-slate-400'
                                                }`}
                                            />
                                            <input
                                                id="contact-name"
                                                ref={nameInputRef}
                                                type="text"
                                                name="name"
                                                value={formData.name}
                                                onChange={handleInputChange}
                                                placeholder="Your Name"
                                                required
                                                suppressHydrationWarning
                                                className={`w-full rounded-xl pl-10 pr-4 py-3 text-sm border outline-none transition-all ${
                                                    isDark
                                                        ? 'bg-black/45 border-white/10 text-white placeholder:text-zinc-500 focus:border-teal-400/60 focus:ring-2 focus:ring-teal-500/20'
                                                        : 'bg-white/85 border-slate-200/80 text-slate-900 placeholder:text-slate-400 focus:border-teal-400 focus:ring-2 focus:ring-teal-500/15'
                                                }`}
                                            />
                                        </div>

                                        <div className="relative">
                                            <label htmlFor="contact-email" className="sr-only">
                                                Your Email
                                            </label>
                                            <Mail
                                                className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${
                                                    isDark ? 'text-zinc-500' : 'text-slate-400'
                                                }`}
                                            />
                                            <input
                                                id="contact-email"
                                                type="email"
                                                name="email"
                                                value={formData.email}
                                                onChange={handleInputChange}
                                                placeholder="Your Email"
                                                required
                                                suppressHydrationWarning
                                                className={`w-full rounded-xl pl-10 pr-4 py-3 text-sm border outline-none transition-all ${
                                                    isDark
                                                        ? 'bg-black/45 border-white/10 text-white placeholder:text-zinc-500 focus:border-teal-400/60 focus:ring-2 focus:ring-teal-500/20'
                                                        : 'bg-white/85 border-slate-200/80 text-slate-900 placeholder:text-slate-400 focus:border-teal-400 focus:ring-2 focus:ring-teal-500/15'
                                                }`}
                                            />
                                        </div>
                                    </div>

                                    {/* 3rd Field: Message */}
                                    <div className="relative">
                                        <label htmlFor="contact-message" className="sr-only">
                                            Your Message
                                        </label>
                                        <PenLine
                                            className={`w-4 h-4 absolute left-3.5 top-3.5 pointer-events-none ${
                                                isDark ? 'text-zinc-500' : 'text-slate-400'
                                            }`}
                                        />
                                        <textarea
                                            id="contact-message"
                                            rows={5}
                                            name="message"
                                            value={formData.message}
                                            onChange={handleInputChange}
                                            placeholder="Your Message..."
                                            required
                                            suppressHydrationWarning
                                            className={`w-full rounded-2xl pl-10 pr-4 py-3 text-sm border outline-none transition-all resize-none ${
                                                isDark
                                                    ? 'bg-black/45 border-white/10 text-white placeholder:text-zinc-500 focus:border-teal-400/60 focus:ring-2 focus:ring-teal-500/20'
                                                    : 'bg-white/85 border-slate-200/80 text-slate-900 placeholder:text-slate-400 focus:border-teal-400 focus:ring-2 focus:ring-teal-500/15'
                                            }`}
                                        />
                                    </div>

                                    {/* Mint-to-Coral Gradient Submit Button */}
                                    <motion.button
                                        whileHover={{ scale: status === 'submitting' ? 1 : 1.015 }}
                                        whileTap={{ scale: status === 'submitting' ? 1 : 0.985 }}
                                        disabled={status === 'submitting'}
                                        type="submit"
                                        className="w-full rounded-full py-3.5 px-6 font-bold text-sm text-white bg-gradient-to-r from-[#10b981] via-[#34d399] to-[#ff6a45] shadow-[0_14px_30px_-8px_rgba(20,184,166,0.45)] hover:brightness-105 transition-all flex items-center justify-center gap-2 group disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
                                    >
                                        <Send className="w-4 h-4" />
                                        <span>{status === 'submitting' ? 'Sending...' : 'Send Message'}</span>
                                        {status === 'submitting' ? (
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                        ) : (
                                            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                        )}
                                    </motion.button>
                                </form>
                            )}
                        </div>
                    </motion.div>
                </div>

                {/* Bottom Full-Width Glass Bento Strip: Chat Bubbles | Callout CTA | Quick Links */}
                <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7, delay: 0.15 }}
                    className={`mt-10 md:mt-12 rounded-[32px] p-5 sm:p-6 border backdrop-blur-2xl ${
                        isDark
                            ? 'bg-zinc-900/65 border-white/10 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.65)]'
                            : 'bg-white/70 border-white/90 shadow-[0_25px_60px_-15px_rgba(15,23,42,0.08)]'
                    }`}
                >
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                        {/* Left: Live Persistent Animated Chat Bubbles Preview */}
                        <div
                            className={`lg:col-span-5 relative rounded-2xl p-4 sm:p-5 border overflow-hidden ${
                                isDark
                                    ? 'bg-zinc-950/75 border-white/10 shadow-inner'
                                    : 'bg-gradient-to-br from-teal-50/75 via-white/80 to-orange-50/65 border-white/95 shadow-inner'
                            }`}
                        >
                            {/* Subtle ambient corner glow inside message panel */}
                            <div
                                aria-hidden="true"
                                className={`pointer-events-none absolute -top-10 -right-10 w-32 h-32 rounded-full blur-2xl ${
                                    isDark ? 'bg-teal-500/15' : 'bg-teal-300/30'
                                }`}
                            />

                            {/* Live Indicator & Floating Teal Chat Icon */}
                            <div className="relative z-10 flex items-center justify-between mb-3.5">
                                <div className="flex items-center gap-2">
                                    <span
                                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                                            isDark
                                                ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300'
                                                : 'bg-white/90 border-emerald-200/80 text-teal-700 shadow-2xs'
                                        }`}
                                    >
                                        <span className="relative flex h-2 w-2">
                                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                                            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                                        </span>
                                        {isLiveFeed ? 'Recent Messages' : 'Live Inbox'}
                                    </span>
                                    <span className={`text-[10px] font-semibold ${isDark ? 'text-zinc-500' : 'text-slate-400'}`}>
                                        Latest 3
                                    </span>
                                </div>

                                <motion.div
                                    animate={{ y: [0, -3, 0] }}
                                    transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
                                    className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 text-white flex items-center justify-center shadow-md shadow-teal-500/30"
                                >
                                    <MessageCircle className="w-4 h-4" />
                                </motion.div>
                            </div>

                            <div className="relative z-10 space-y-2.5">
                                <AnimatePresence initial={false} mode="popLayout">
                                    {chatItems.map((item, idx) => {
                                        const isSecond = idx === 1;
                                        const isLatest = idx === 0 && isLiveFeed;
                                        const avatarGrad = AVATAR_GRADIENTS[idx % AVATAR_GRADIENTS.length];
                                        return (
                                            <motion.div
                                                key={item.id}
                                                layout
                                                initial={{ opacity: 0, y: 14, scale: 0.95 }}
                                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                                exit={{ opacity: 0, y: -12, scale: 0.94 }}
                                                transition={{
                                                    type: 'spring',
                                                    stiffness: 320,
                                                    damping: 26,
                                                    delay: idx * 0.05,
                                                }}
                                                whileHover={{ y: -2, scale: 1.015 }}
                                                className={`flex items-center gap-2.5 ${isSecond ? 'justify-end pl-5' : 'pr-5'}`}
                                            >
                                                {!isSecond && (
                                                    <div
                                                        aria-hidden="true"
                                                        className={`w-8 h-8 rounded-full bg-gradient-to-br ${avatarGrad} text-white text-[11px] font-extrabold flex items-center justify-center shadow-md shrink-0 ring-2 ${
                                                            isDark ? 'ring-black/50' : 'ring-white'
                                                        }`}
                                                    >
                                                        {getInitials(item.name)}
                                                    </div>
                                                )}

                                                <motion.div
                                                    animate={{ y: [0, idx % 2 === 0 ? -2 : 2, 0] }}
                                                    transition={{
                                                        duration: 4.5 + idx * 0.6,
                                                        repeat: Infinity,
                                                        ease: 'easeInOut',
                                                    }}
                                                    className={`relative rounded-2xl px-3.5 py-2.5 border transition-shadow duration-300 max-w-[275px] w-full ${
                                                        isSecond
                                                            ? isDark
                                                                ? 'bg-gradient-to-r from-emerald-950/85 to-teal-950/75 border-emerald-500/25 text-emerald-50 shadow-[0_8px_22px_-8px_rgba(16,185,129,0.25)]'
                                                                : 'bg-gradient-to-r from-emerald-50/95 to-teal-50/95 border-emerald-200/80 text-slate-800 shadow-[0_8px_22px_-10px_rgba(16,185,129,0.25)]'
                                                            : isDark
                                                                ? 'bg-zinc-900/95 border-white/10 text-zinc-100 shadow-[0_10px_25px_-10px_rgba(0,0,0,0.6)]'
                                                                : 'bg-white/95 border-white text-slate-800 shadow-[0_10px_25px_-10px_rgba(15,23,42,0.12)]'
                                                    } ${
                                                        isLatest
                                                            ? isDark
                                                                ? 'ring-1 ring-[#ff6a45]/40'
                                                                : 'ring-1 ring-[#ff6a45]/30'
                                                            : ''
                                                    }`}
                                                >
                                                    <div className="flex items-center justify-between gap-2 mb-1">
                                                        <div className="flex items-center gap-1.5 min-w-0">
                                                            <span
                                                                className={`text-[11px] font-extrabold tracking-tight truncate ${
                                                                    isSecond
                                                                        ? isDark
                                                                            ? 'text-emerald-300'
                                                                            : 'text-teal-700'
                                                                        : isDark
                                                                            ? 'text-orange-300'
                                                                            : 'text-[#e85530]'
                                                                }`}
                                                            >
                                                                {item.name}
                                                            </span>
                                                            {isLatest && (
                                                                <span className="px-1.5 py-0.2 rounded-full bg-gradient-to-r from-[#ff6a45] to-teal-500 text-white text-[8px] font-extrabold uppercase tracking-wider">
                                                                    New
                                                                </span>
                                                            )}
                                                        </div>
                                                        <span
                                                            className={`inline-flex items-center gap-0.5 text-[9.5px] font-medium shrink-0 ${
                                                                isDark ? 'text-zinc-400' : 'text-slate-400'
                                                            }`}
                                                        >
                                                            {item.time}
                                                            <CheckCheck
                                                                className={`w-3 h-3 ${
                                                                    isSecond ? 'text-teal-500' : 'text-emerald-500/80'
                                                                }`}
                                                            />
                                                        </span>
                                                    </div>
                                                    <p
                                                        className={`text-xs font-medium leading-snug line-clamp-2 ${
                                                            isDark ? 'text-zinc-200' : 'text-slate-700'
                                                        }`}
                                                    >
                                                        {item.text}
                                                    </p>
                                                </motion.div>

                                                {isSecond && (
                                                    <div
                                                        aria-hidden="true"
                                                        className={`w-8 h-8 rounded-full bg-gradient-to-br ${avatarGrad} text-white text-[11px] font-extrabold flex items-center justify-center shadow-md shrink-0 ring-2 ${
                                                            isDark ? 'ring-black/50' : 'ring-white'
                                                        }`}
                                                    >
                                                        {getInitials(item.name)}
                                                    </div>
                                                )}
                                            </motion.div>
                                        );
                                    })}
                                </AnimatePresence>
                            </div>
                        </div>

                        {/* Middle: Callout CTA */}
                        <div className="lg:col-span-4 flex flex-col items-center lg:items-start text-center lg:text-left px-2">
                            <h4 className={`text-xl sm:text-2xl font-extrabold tracking-tight leading-snug ${isDark ? 'text-white' : 'text-slate-900'}`}>
                                Have an idea or role in mind?
                            </h4>
                            <p className={`mt-1.5 text-xs sm:text-sm leading-relaxed ${isDark ? 'text-zinc-400' : 'text-slate-600'}`}>
                                Send a quick note in the form above — your message appears right here.
                            </p>

                            {/* Mint-to-coral accent wave bar */}
                            <div className="mt-3 mb-4 h-1 w-24 rounded-full bg-gradient-to-r from-teal-400 via-emerald-400 to-[#ff6a45]" />

                            <button
                                type="button"
                                onClick={focusContactForm}
                                className={`group inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs sm:text-sm font-bold border transition-all cursor-pointer shadow-sm ${
                                    isDark
                                        ? 'bg-white/5 border-orange-400/50 text-white hover:bg-orange-500/15'
                                        : 'bg-white border-orange-300 text-slate-800 hover:border-[#ff6a45] hover:shadow-md'
                                }`}
                            >
                                <span>Write Your Message</span>
                                <ArrowRight className="w-4 h-4 text-[#ff6a45] group-hover:translate-x-0.5 transition-transform" />
                            </button>
                        </div>

                        {/* Right: Quick Links Card */}
                        <div
                            className={`lg:col-span-3 rounded-2xl p-4 border ${
                                isDark ? 'bg-black/40 border-white/10' : 'bg-white/75 border-white shadow-xs'
                            }`}
                        >
                            <div className="flex items-center gap-2 mb-3">
                                <span className="w-7 h-7 rounded-full bg-orange-500/15 text-[#ff6a45] flex items-center justify-center">
                                    <Zap className="w-3.5 h-3.5" />
                                </span>
                                <span className={`text-sm font-extrabold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                                    Quick Links
                                </span>
                            </div>

                            <div className="space-y-2">
                                <a
                                    href="https://www.linkedin.com/in/patchipala-srinivas-524902256/"
                                    target="_blank"
                                    rel="noreferrer"
                                    className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs font-bold border transition-all ${
                                        isDark
                                            ? 'bg-zinc-900/70 border-white/10 text-zinc-200 hover:border-sky-500/40'
                                            : 'bg-white border-slate-100 text-slate-700 hover:border-sky-200 hover:shadow-xs'
                                    }`}
                                >
                                    <span className="flex items-center gap-2.5">
                                        <span className="w-6 h-6 rounded-md bg-[#0A66C2]/15 text-[#0A66C2] flex items-center justify-center">
                                            <FaLinkedin className="w-3.5 h-3.5" />
                                        </span>
                                        <span>LinkedIn</span>
                                    </span>
                                    <ExternalLink className="w-3.5 h-3.5 opacity-50" />
                                </a>

                                <a
                                    href="https://github.com/srinivasaiml"
                                    target="_blank"
                                    rel="noreferrer"
                                    className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs font-bold border transition-all ${
                                        isDark
                                            ? 'bg-zinc-900/70 border-white/10 text-zinc-200 hover:border-white/30'
                                            : 'bg-white border-slate-100 text-slate-700 hover:border-slate-300 hover:shadow-xs'
                                    }`}
                                >
                                    <span className="flex items-center gap-2.5">
                                        <span
                                            className={`w-6 h-6 rounded-md flex items-center justify-center ${
                                                isDark ? 'bg-white/10 text-white' : 'bg-slate-900/10 text-slate-900'
                                            }`}
                                        >
                                            <FaGithub className="w-3.5 h-3.5" />
                                        </span>
                                        <span>GitHub</span>
                                    </span>
                                    <ExternalLink className="w-3.5 h-3.5 opacity-50" />
                                </a>

                                <a
                                    href="#home"
                                    onClick={scrollToPortfolio}
                                    className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs font-bold border transition-all ${
                                        isDark
                                            ? 'bg-zinc-900/70 border-white/10 text-zinc-200 hover:border-teal-500/40'
                                            : 'bg-white border-slate-100 text-slate-700 hover:border-teal-200 hover:shadow-xs'
                                    }`}
                                >
                                    <span className="flex items-center gap-2.5">
                                        <span className="w-6 h-6 rounded-md bg-teal-500/15 text-teal-600 dark:text-teal-400 flex items-center justify-center">
                                            <Globe className="w-3.5 h-3.5" />
                                        </span>
                                        <span>Portfolio</span>
                                    </span>
                                    <ExternalLink className="w-3.5 h-3.5 opacity-50" />
                                </a>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>
        </section>
    );
};

export default Contact;
