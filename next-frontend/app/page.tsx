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
            "url": "https://srinivaspatchipala.netlify.app/",
            "image": "https://srinivaspatchipala.netlify.app/profile_pic.jpg",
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
