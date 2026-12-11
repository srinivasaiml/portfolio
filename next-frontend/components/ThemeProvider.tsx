"use client";

import React, { createContext, useContext, useLayoutEffect, useState } from 'react';

type Theme = 'light' | 'dark';

interface ThemeContextType {
    theme: Theme;
    toggleTheme: () => void;
    mounted: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    // Always render 'dark' on the very first render (server + client hydration)
    // so SSR HTML and client hydrated HTML match. Real preference is applied after mount.
    const [theme, setTheme] = useState<Theme>('dark');
    const [mounted, setMounted] = useState(false);

    useLayoutEffect(() => {
        const root = window.document.documentElement;
        const saved = localStorage.getItem('theme') as Theme | null;
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        const initialTheme = saved ?? (prefersDark ? 'dark' : 'light');

        root.classList.remove('light', 'dark');
        root.classList.add(initialTheme);
        setTheme(initialTheme);
        setMounted(true);
        try {
            localStorage.setItem('theme', initialTheme);
        } catch { /* noop */ }
    }, []);

    const toggleTheme = () => {
        setTheme((prev) => {
            const next = prev === 'light' ? 'dark' : 'light';
            const root = window.document.documentElement;
            root.classList.remove('light', 'dark');
            root.classList.add(next);
            try {
                localStorage.setItem('theme', next);
            } catch { /* noop */ }
            return next;
        });
    };

    return (
        <ThemeContext.Provider value={{ theme, toggleTheme, mounted }}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (context === undefined) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
};
