import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/ThemeProvider";
import Navbar from "@/components/Navbar";
import CustomCursor from "@/components/CustomCursor";
import SmoothScroll from "@/components/SmoothScroll";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

import { Playfair_Display } from "next/font/google";
const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://srinivaspatchipala.vercel.app/"),
  title: {
    template: "%s | Patchipala Srinivas",
    default: "Patchipala Srinivas | Full Stack Developer Portfolio",
  },
  description:
    "Hi, I'm Srinivas — a passionate and dedicated Full Stack Developer specializing in React, Node.js, MongoDB, and AI-powered projects. Explore my portfolio to see creative, scalable, and modern web apps.",
  keywords: [
    "Patchipala Srinivas",
    "Srinivas Patchipala",
    "Full Stack Developer",
    "MERN Stack",
    "React Developer",
    "Node.js",
    "MongoDB",
    "Express",
    "Portfolio",
    "Andhra Pradesh",
    "India",
    "AI Projects",
    "Smart Library",
    "Doctor Appointment Booking",
    "Gesture Control",
  ],
  authors: [{ name: "Patchipala Srinivas" }],
  openGraph: {
    type: "website",
    url: "https://srinivaspatchipala.vercel.app/",
    title: "Patchipala Srinivas | Full Stack Developer Portfolio",
    description:
      "Explore my portfolio — creative and modern full stack projects built using the MERN stack, AI, and real-time web technologies.",
    images: [
      {
        url: "https://srinivaspatchipala.vercel.app/profile_pic.jpg",
        width: 1200,
        height: 630,
        alt: "Patchipala Srinivas",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Patchipala Srinivas | Full Stack Developer Portfolio",
    description:
      "Hi, I'm Srinivas — a passionate Full Stack Developer specializing in React, Node.js, MongoDB, and AI projects.",
    images: ["https://srinivaspatchipala.vercel.app/profile_pic.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    canonical: "https://srinivaspatchipala.vercel.app/",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable} ${playfair.variable} antialiased bg-background text-foreground transition-colors duration-500`}>
        <script
          id="theme-init"
          dangerouslySetInnerHTML={{
            __html: `
              (() => {
                try {
                  const saved = localStorage.getItem('theme');
                  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                  const theme = saved === 'light' || saved === 'dark' ? saved : (prefersDark ? 'dark' : 'light');
                  document.documentElement.classList.remove('light', 'dark');
                  document.documentElement.classList.add(theme);
                  document.documentElement.style.colorScheme = theme;
                } catch { /* noop */ }
              })();
            `,
          }}
        />
        <ThemeProvider>
          <CustomCursor />
          <SmoothScroll>
            <Navbar />
            <main>
              {children}
            </main>
          </SmoothScroll>
        </ThemeProvider>
      </body>
    </html>
  );
}
