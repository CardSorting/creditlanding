import { useEffect, useRef, useState } from "react";
import { LoadingScreen, ScrollProgress, BackToTop } from "../components/common";
import { LandingNavbar } from "../components/landing/LandingNavbar";
import { LandingHero } from "../components/landing/LandingHero";
import { SocialProof } from "../components/landing/SocialProof";
import { ValueProposition } from "../components/landing/ValueProposition";
import { Features } from "../components/landing/Features";
import { WhatYouDesign } from "../components/landing/WhatYouDesign";
import { Gallery } from "../components/landing/Gallery";
import { CreatorShowcase } from "../components/landing/CreatorShowcase";
import { Process } from "../components/landing/Process";
import { Testimonials } from "../components/landing/Testimonials";
import { PricingPreview } from "../components/landing/PricingPreview";
import { FAQ } from "../components/landing/FAQ";
import { FinalCTA } from "../components/landing/FinalCTA";
import { Footer } from "../components/landing/Footer";

export function LandingPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [scrollProgress, setScrollProgress] = useState(0);
  const scrollRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);
  const lastMouseMoveRef = useRef<number>(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
      document.body.classList.add('loaded');
    }, 400);

    const observerOptions = {
      threshold: [0, 0.05, 0.1, 0.2, 0.3, 0.5],
      rootMargin: '0px 0px -80px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          requestAnimationFrame(() => {
            entry.target.classList.add('in-view');
            
            const children = entry.target.querySelectorAll('.scroll-reveal-child');
            children.forEach((child, i) => {
              const delay = i * 60 + Math.sin(i * 0.5) * 20;
              setTimeout(() => {
                requestAnimationFrame(() => {
                  (child as HTMLElement).classList.add('in-view');
                  (child as HTMLElement).style.animation = `childRevealSpring 0.9s cubic-bezier(0.34, 1.56, 0.64, 1) forwards`;
                });
              }, delay);
            });
            
            const sectionTitle = entry.target.querySelector('.section-title');
            const sectionDescription = entry.target.querySelector('.section-description');
            
            if (sectionTitle) {
              setTimeout(() => {
                requestAnimationFrame(() => {
                  sectionTitle.classList.add('in-view');
                });
              }, 150);
            }
            
            if (sectionDescription) {
              setTimeout(() => {
                requestAnimationFrame(() => {
                  sectionDescription.classList.add('in-view');
                });
              }, 400);
            }
            
            if (entry.target.tagName === 'SECTION') {
              entry.target.classList.add('in-view');
            }
          });
        }
      });
    }, observerOptions);

    const elements = document.querySelectorAll('.scroll-reveal');
    elements.forEach((el) => observer.observe(el));

    let lastScrollY = window.scrollY;
    let scrollVelocity = 0;
    let scrollAcceleration = 0;
    const velocityHistory: number[] = [];
    const maxHistoryLength = 8;
    let lastTime = performance.now();
    
    const updateScrollProgress = () => {
      const now = performance.now();
      const deltaTime = Math.min((now - lastTime) / 16.67, 1);
      lastTime = now;
      
      const scrolled = window.scrollY;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const progress = Math.min(100, Math.max(0, (scrolled / maxScroll) * 100));
      
      const currentVelocity = (scrolled - lastScrollY) / Math.max(deltaTime, 0.016);
      velocityHistory.push(currentVelocity);
      if (velocityHistory.length > maxHistoryLength) {
        velocityHistory.shift();
      }
      
      scrollVelocity = velocityHistory.reduce((sum, vel, idx) => {
        const weight = (idx + 1) / velocityHistory.length;
        return sum + vel * weight;
      }, 0) / velocityHistory.reduce((sum, _, idx) => sum + (idx + 1) / velocityHistory.length, 0);
      
      scrollAcceleration = currentVelocity - scrollVelocity;
      lastScrollY = scrolled;
      
      const currentProgress = scrollRef.current;
      const diff = progress - currentProgress;
      const absVelocity = Math.abs(scrollVelocity);
      const absAccel = Math.abs(scrollAcceleration);
      
      let momentum = 0.12;
      if (absVelocity > 8) {
        momentum = 0.35;
      } else if (absVelocity > 5) {
        momentum = 0.28;
      } else if (absVelocity > 2) {
        momentum = 0.20;
      } else if (absVelocity > 0.5) {
        momentum = 0.15;
      }
      
      if (absAccel > 1.5) {
        momentum += 0.08;
      } else if (absAccel > 0.5) {
        momentum += 0.04;
      }
      
      scrollRef.current = currentProgress + diff * momentum;
      setScrollProgress(scrollRef.current);
      
      document.documentElement.style.setProperty('--scroll-velocity', `${Math.min(10, absVelocity)}`);

      const parallaxElements = document.querySelectorAll('.parallax-slow, .parallax-fast');
      parallaxElements.forEach((el) => {
        const speed = el.classList.contains('parallax-fast') ? 0.3 : 0.15;
        const yPos = scrolled * speed;
        (el as HTMLElement).style.transform = `translate3d(0, ${yPos}px, 0)`;
      });

      const sections = document.querySelectorAll('section');
      sections.forEach((section) => {
        const rect = section.getBoundingClientRect();
        const viewportHeight = window.innerHeight;
        const sectionTop = rect.top;
        const sectionHeight = rect.height;
        const sectionCenter = sectionTop + sectionHeight / 2;
        const viewportCenter = viewportHeight / 2;
        
        const distanceFromCenter = Math.abs(sectionCenter - viewportCenter);
        const maxDistance = viewportHeight / 2 + sectionHeight / 2;
        
        let opacity = 1;
        if (sectionTop < viewportHeight && sectionTop > -sectionHeight) {
          opacity = Math.max(0.4, 1 - (distanceFromCenter / maxDistance) * 0.6);
        } else {
          opacity = sectionTop < 0 ? 0.3 : 0.4;
        }
        
        const scale = 1 - (distanceFromCenter / maxDistance) * 0.05;
        const velocityScale = Math.min(1.02, 1 + Math.abs(scrollVelocity) * 0.001);
        
        (section as HTMLElement).style.opacity = opacity.toString();
        (section as HTMLElement).style.transform = `scale(${Math.min(scale, velocityScale)})`;
        (section as HTMLElement).style.transformOrigin = 'center top';
      });

      rafRef.current = requestAnimationFrame(updateScrollProgress);
    };

    const handleMouseMove = (e: MouseEvent) => {
      const now = performance.now();
      if (now - lastMouseMoveRef.current < 6) return;
      lastMouseMoveRef.current = now;

      requestAnimationFrame(() => {
        const cards = document.querySelectorAll('.feature-card, .value-card, .gallery-item, .testimonial-card, .pricing-card, .possibility-card, .creator-card');
        cards.forEach((card) => {
          const rect = card.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          const centerX = rect.width / 2;
          const centerY = rect.height / 2;
          const moveX = (x - centerX) / centerX;
          const moveY = (y - centerY) / centerY;
          
          const currentXStr = (card as HTMLElement).style.getPropertyValue('--mouse-x') || '50%';
          const currentYStr = (card as HTMLElement).style.getPropertyValue('--mouse-y') || '50%';
          const currentX = parseFloat(currentXStr);
          const currentY = parseFloat(currentYStr);
          const targetX = 50 + moveX * 18;
          const targetY = 50 + moveY * 18;
          
          const distanceX = Math.abs(targetX - currentX);
          const distanceY = Math.abs(targetY - currentY);
          
          let lerpSpeedX = 0.25;
          let lerpSpeedY = 0.25;
          
          if (distanceX > 8) {
            lerpSpeedX = 0.35;
          } else if (distanceX > 4) {
            lerpSpeedX = 0.28;
          } else {
            lerpSpeedX = 0.18;
          }
          
          if (distanceY > 8) {
            lerpSpeedY = 0.35;
          } else if (distanceY > 4) {
            lerpSpeedY = 0.28;
          } else {
            lerpSpeedY = 0.18;
          }
          
          (card as HTMLElement).style.setProperty('--mouse-x', `${currentX + (targetX - currentX) * lerpSpeedX}%`);
          (card as HTMLElement).style.setProperty('--mouse-y', `${currentY + (targetY - currentY) * lerpSpeedY}%`);
          
          if (card.classList.contains('feature-card') || card.classList.contains('value-card') || card.classList.contains('gallery-item')) {
            const rotateY = moveX * 1.0;
            const rotateX = -moveY * 1.0;
            
            const currentRotY = parseFloat((card as HTMLElement).style.getPropertyValue('--rotate-y') || '0');
            const currentRotX = parseFloat((card as HTMLElement).style.getPropertyValue('--rotate-x') || '0');
            
            const rotLerpSpeed = 0.22;
            
            (card as HTMLElement).style.setProperty('--rotate-y', `${currentRotY + (rotateY - currentRotY) * rotLerpSpeed}deg`);
            (card as HTMLElement).style.setProperty('--rotate-x', `${currentRotX + (rotateX - currentRotX) * rotLerpSpeed}deg`);
          }
        });
      });
    };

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

    rafRef.current = requestAnimationFrame(updateScrollProgress);
    window.addEventListener('scroll', () => {
      if (!rafRef.current) {
        rafRef.current = requestAnimationFrame(updateScrollProgress);
      }
    }, { passive: true });
    
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('click', handleAnchorClick);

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
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
      window.removeEventListener('mousemove', handleMouseMove);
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
        <CreatorShowcase />
        <Process />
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

