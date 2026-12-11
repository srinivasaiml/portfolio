import type { Metadata } from "next";
import SectionPage from '@/components/SectionPage';
import Hero from '@/components/Hero';
import About from '@/components/About';
import Education from '@/components/Education';
import Skills from '@/components/Skills';
import Experience from '@/components/Experience';
import Projects from '@/components/Projects';
import Certificates from '@/components/Certificates';
import Contact from '@/components/Contact';
import CinematicFooter from '@/components/CinematicFooter';

export const metadata: Metadata = {
  title: "Patchipala Srinivas | Full Stack Developer Portfolio",
  description:
    "Hi, I'm Srinivas — a passionate Full Stack Developer specializing in React, Node.js, MongoDB, and AI-powered projects. Explore my portfolio with certifications, projects, and contact options.",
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
    "Web Developer",
    "Software Engineer",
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
    siteName: "Patchipala Srinivas Portfolio",
  },
  twitter: {
    card: "summary_large_image",
    title: "Patchipala Srinivas | Full Stack Developer Portfolio",
    description:
      "Hi, I'm Srinivas — a passionate Full Stack Developer specializing in React, Node.js, MongoDB, and AI projects.",
    images: ["https://srinivaspatchipala.vercel.app/profile_pic.jpg"],
    creator: "@srinivasaiml",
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

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Person",
            "name": "Patchipala Srinivas",
            "url": "https://srinivaspatchipala.vercel.app/",
            "image": "https://srinivaspatchipala.vercel.app/profile_pic.jpg",
            "jobTitle": "Full Stack Developer",
            "description":
              "Passionate Full Stack Developer specializing in MERN stack and AI-integrated web applications.",
            "worksFor": {
              "@type": "Organization",
              "name": "Independent Developer",
            },
            "address": {
              "@type": "PostalAddress",
              "addressLocality": "Surampalem",
              "addressRegion": "Andhra Pradesh",
              "addressCountry": "IN",
            },
            "sameAs": [
              "https://github.com/srinivasaiml",
              "https://www.linkedin.com/in/patchipala-srinivas-524902256/",
            ],
          }),
        }}
      />
      <SectionPage>
        <div className="space-y-0">
          <Hero />
          <About />
          <Skills />
          <Projects />
          <Experience />
          <Education />
          <Certificates />
          <Contact />
          <CinematicFooter />
        </div>
      </SectionPage>
    </>
  );
}
