import { useEffect, useState } from "react";
import { LoadingScreen, ScrollProgress, BackToTop } from "../components/common";
import { LandingNavbar } from "../components/landing/LandingNavbar";
import { LandingHero } from "../components/landing/LandingHero";
import { SocialProof } from "../components/landing/SocialProof";
import { ValueProposition } from "../components/landing/ValueProposition";
import { Features } from "../components/landing/Features";
import { WhatYouDesign } from "../components/landing/WhatYouDesign";
import { Gallery } from "../components/landing/Gallery";
import { Testimonials } from "../components/landing/Testimonials";
import { PricingPreview } from "../components/landing/PricingPreview";
import { FAQ } from "../components/landing/FAQ";
import { FinalCTA } from "../components/landing/FinalCTA";
import { Footer } from "../components/landing/Footer";

export function LandingPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
      document.body.classList.add('loaded');
    }, 400);

    // Simple scroll reveal
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    });

    const elements = document.querySelectorAll('.scroll-reveal');
    elements.forEach((el) => observer.observe(el));

    // Simple scroll progress
    const updateScrollProgress = () => {
      const scrolled = window.scrollY;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const progress = Math.min(100, Math.max(0, (scrolled / maxScroll) * 100));
      setScrollProgress(progress);
    };

    window.addEventListener('scroll', updateScrollProgress, { passive: true });

    // Smooth anchor scrolling
    const handleAnchorClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest('a[href^="#"]');
      if (target) {
        e.preventDefault();
        const href = target.getAttribute('href');
        if (href && href !== '#') {
          const element = document.querySelector(href);
          if (element) {
            const headerOffset = 100;
            const elementPosition = element.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
            
            window.scrollTo({
              top: offsetPosition,
              behavior: 'smooth'
            });
          }
        }
      }
    };

    document.addEventListener('click', handleAnchorClick);

    // FAQ keyboard handling
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.faq-item.open').forEach((item) => {
          item.classList.remove('open');
        });
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      clearTimeout(timer);
      elements.forEach((el) => observer.unobserve(el));
      window.removeEventListener('scroll', updateScrollProgress);
      document.removeEventListener('click', handleAnchorClick);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <>
      <a href="#main-content" className="skip-link">Skip to main content</a>
      {isLoading && <LoadingScreen />}
      <ScrollProgress progress={scrollProgress} />
      <div className="page" id="main-content">
        <LandingNavbar />
        <LandingHero />
        <SocialProof />
        <ValueProposition />
        <Features />
        <WhatYouDesign />
        <Gallery />
        <Testimonials />
        <PricingPreview />
        <FAQ />
        <FinalCTA />
        <Footer />
      </div>
      <BackToTop />
    </>
  );
}

