import { useEffect, useRef, useState } from "react";
import { BrowserRouter, Routes, Route, Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "./contexts/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import CardDesigner from "./pages/CardDesigner";
import PersonalGallery from "./pages/PersonalGallery";
import Marketplace from "./pages/Marketplace";
import SellerDashboard from "./pages/SellerDashboard";
import Credits from "./pages/Credits";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import Support from "./pages/Support";
import ArticleDetail from "./pages/ArticleDetail";
import AdminOrders from "./pages/AdminOrders";
import AdminOrderDetail from "./pages/AdminOrderDetail";
import AdminDashboard from "./pages/AdminDashboard";
import AdminAnalytics from "./pages/AdminAnalytics";
import AdminUsers from "./pages/AdminUsers";
import AdminReports from "./pages/AdminReports";
import AdminSettings from "./pages/AdminSettings";
import { AdminLayout } from "./components/admin/AdminLayout";
import OrderDecal from "./pages/OrderDecal";
import OrderConfirmation from "./pages/OrderConfirmation";
import OrderHistory from "./pages/OrderHistory";
import OrderTracking from "./pages/OrderTracking";
import { CreditDisplayCompact } from "./components/CreditDisplay";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { getWalletSummary } from "./services/marketplace";

// Animated Number Component with smooth counting animation and spring physics
function AnimatedNumber({ 
  value, 
  suffix = "", 
  prefix = "", 
  duration = 1500,
  decimals = 0,
  className = "",
}: { 
  value: number | string; 
  suffix?: string; 
  prefix?: string;
  duration?: number;
  decimals?: number;
  className?: string;
}) {
  const [displayValue, setDisplayValue] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const targetValue = typeof value === 'string' ? parseFloat(value.replace(/[^0-9.]/g, '')) || 0 : value;
  const isPercentage = typeof value === 'string' && value.includes('%');
  const isKFormat = typeof value === 'string' && value.includes('K');
  const isPlusFormat = typeof value === 'string' && value.includes('+');
  const ref = useRef<HTMLDivElement>(null);
  const velocityRef = useRef(0);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !isVisible) {
            setIsVisible(true);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => {
      if (ref.current) {
        observer.unobserve(ref.current);
      }
    };
  }, [isVisible]);

  useEffect(() => {
    if (!isVisible) return;

    let startTime: number | null = null;
    let lastTime: number | null = null;
    let animationFrame: number;
    let current = 0;
    velocityRef.current = 0;

    // Spring physics for more natural motion
    const spring = {
      tension: 0.15,
      friction: 0.8,
      mass: 1
    };

    const animate = (currentTime: number) => {
      if (startTime === null) {
        startTime = currentTime;
        lastTime = currentTime;
      }
      
      const deltaTime = Math.min((currentTime - (lastTime || currentTime)) / 1000, 0.02); // Cap at 20ms
      lastTime = currentTime;
      
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Enhanced easing with spring physics for final approach
      if (progress < 0.8) {
        // Fast initial acceleration
        const easeProgress = 1 - Math.pow(1 - progress / 0.8, 3);
        current = targetValue * easeProgress;
      } else {
        // Spring physics for final approach
        const springForce = (targetValue - current) * spring.tension;
        const damping = velocityRef.current * spring.friction;
        const acceleration = (springForce - damping) / spring.mass;
        velocityRef.current += acceleration * deltaTime * 60;
        current += velocityRef.current * deltaTime * 60;
      }

      // Ensure we don't overshoot
      current = Math.min(current, targetValue);
      setDisplayValue(current);

      if (progress < 1 || Math.abs(targetValue - current) > 0.01) {
        animationFrame = requestAnimationFrame(animate);
      } else {
        setDisplayValue(targetValue);
        // Add completion class for celebration effect
        if (ref.current) {
          ref.current.classList.add('completed');
          setTimeout(() => {
            if (ref.current) {
              ref.current.classList.remove('completed');
            }
          }, 600);
        }
      }
    };

    animationFrame = requestAnimationFrame(animate);

    return () => {
      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
      }
    };
  }, [isVisible, targetValue, duration]);

  const formatValue = (val: number): string => {
    // Check if we should format as K (thousands)
    const shouldFormatK = isKFormat || (typeof value === 'string' && value.includes('K')) || (targetValue >= 1000 && suffix.includes('K'));
    
    if (shouldFormatK) {
      if (targetValue >= 1000) {
        return `${(val / 1000).toFixed(decimals)}K`;
      }
      return `${val.toFixed(decimals)}K`;
    }
    if (isPercentage || (typeof value === 'string' && value.includes('%'))) {
      return `${Math.round(val)}%`;
    }
    if (decimals > 0) {
      return val.toFixed(decimals);
    }
    // Format with commas that will animate in
    const rounded = Math.round(val);
    return rounded.toLocaleString('en-US');
  };

  return (
    <div ref={ref} className={`animated-number ${className}`}>
      {prefix}
      <span className="number-value">{formatValue(displayValue)}</span>
      {suffix || (isPlusFormat ? '+' : '')}
    </div>
  );
}


// Custom Icon Components
function IconSparkle({ className = "", size = 20 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" className={`icon-animated icon-sparkle ${className}`}>
      <path className="sparkle-main" d="M10 2L11.5 7.5L17 9L11.5 10.5L10 16L8.5 10.5L3 9L8.5 7.5L10 2Z" fill="currentColor" opacity="0.9"/>
      <path className="sparkle-small-1" d="M4 4L4.5 6L6 6.5L4.5 7L4 9L3.5 7L2 6.5L3.5 6L4 4Z" fill="currentColor" opacity="0.6"/>
      <path className="sparkle-small-2" d="M16 13L16.3 14L17 14.3L16.3 14.6L16 15.6L15.7 14.6L15 14.3L15.7 14L16 13Z" fill="currentColor" opacity="0.5"/>
    </svg>
  );
}

function IconTrophy({ className = "", size = 24 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={`icon-animated icon-trophy ${className}`}>
      <path className="trophy-cup" d="M6 3H18V7C18 9.5 16.5 11.5 14.5 12C14.5 13.5 14.5 15 12 15C9.5 15 9.5 13.5 9.5 12C7.5 11.5 6 9.5 6 7V3Z" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
      <path className="trophy-rim" d="M6 7H18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <path className="trophy-base" d="M9 15V19H15V15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <path className="trophy-handle" d="M12 19V21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  );
}

function IconStar({ className = "", size = 20, filled = false }: { className?: string; size?: number; filled?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" className={`icon-animated icon-star ${className}`}>
      {filled ? (
        <path className="star-path" d="M10 1L12.5 7.5L19 8L14 12.5L15.5 19L10 15.5L4.5 19L6 12.5L1 8L7.5 7.5L10 1Z" fill="currentColor"/>
      ) : (
        <path className="star-path" d="M10 1L12.5 7.5L19 8L14 12.5L15.5 19L10 15.5L4.5 19L6 12.5L1 8L7.5 7.5L10 1Z" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinejoin="round"/>
      )}
    </svg>
  );
}

function IconRocket({ className = "", size = 24 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={`icon-animated icon-rocket ${className}`}>
      <path className="rocket-body" d="M12 2L15 7L20 8L15 9L12 14L9 9L4 8L9 7L12 2Z" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinejoin="round"/>
      <path className="rocket-trail" d="M12 14V22" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <path className="rocket-wings" d="M8 18L12 14L16 18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function IconLightning({ className = "", size = 24 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={`icon-animated icon-lightning ${className}`}>
      <path className="lightning-bolt" d="M13 2L4 14H12L11 22L20 10H12L13 2Z" fill="currentColor" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
    </svg>
  );
}

function IconPalette({ className = "", size = 24 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={`icon-animated icon-palette ${className}`}>
      <path className="palette-circle" d="M12 2C6.5 2 2 6.5 2 12C2 17.5 6.5 22 12 22C17.5 22 22 17.5 22 12C22 6.5 17.5 2 12 2Z" stroke="currentColor" strokeWidth="1.5" fill="none"/>
      <circle className="palette-dot-1" cx="8" cy="10" r="1.5" fill="currentColor"/>
      <circle className="palette-dot-2" cx="12" cy="8" r="1.5" fill="currentColor"/>
      <circle className="palette-dot-3" cx="16" cy="10" r="1.5" fill="currentColor"/>
      <circle className="palette-dot-4" cx="14" cy="14" r="1.5" fill="currentColor"/>
      <circle className="palette-dot-5" cx="10" cy="16" r="1.5" fill="currentColor"/>
    </svg>
  );
}

function IconMoney({ className = "", size = 24 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={`icon-animated icon-money ${className}`}>
      <rect className="money-bill" x="4" y="6" width="16" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" fill="none"/>
      <circle className="money-center" cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.5" fill="none"/>
      <path className="money-line-1" d="M4 10H2M22 10H20M4 14H2M22 14H20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  );
}

function IconCheck({ className = "", size = 24 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={`icon-animated icon-check ${className}`}>
      <circle className="check-circle" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5" fill="none"/>
      <path className="check-mark" d="M8 12L11 15L16 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function IconGlobe({ className = "", size = 24 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={`icon-animated icon-globe ${className}`}>
      <circle className="globe-circle" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5" fill="none"/>
      <path className="globe-lines" d="M2 12H22M12 2C14.5 4.5 16 8 16 12C16 16 14.5 19.5 12 22C9.5 19.5 8 16 8 12C8 8 9.5 4.5 12 2Z" stroke="currentColor" strokeWidth="1.5" fill="none"/>
    </svg>
  );
}

function IconLock({ className = "", size = 24 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={`icon-animated icon-lock ${className}`}>
      <rect className="lock-body" x="6" y="10" width="12" height="10" rx="2" stroke="currentColor" strokeWidth="1.5" fill="none"/>
      <path className="lock-shackle" d="M8 10V7C8 4.5 9.5 3 12 3C14.5 3 16 4.5 16 7V10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <circle className="lock-keyhole" cx="12" cy="15" r="1.5" fill="currentColor"/>
    </svg>
  );
}

function IconRuler({ className = "", size = 24 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={`icon-animated icon-ruler ${className}`}>
      <path className="ruler-line-1" d="M3 8L21 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <path className="ruler-line-2" d="M3 16L21 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <path className="ruler-line-3" d="M3 12L21 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <path className="ruler-marks" d="M6 4V20M9 4V20M12 4V20M15 4V20M18 4V20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  );
}

function IconPackage({ className = "", size = 24 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={`icon-animated icon-package ${className}`}>
      <path className="package-box" d="M4 8L12 4L20 8V16L12 20L4 16V8Z" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinejoin="round"/>
      <path className="package-top" d="M4 8L12 12L20 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <path className="package-side" d="M12 4V12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  );
}

function IconCamera({ className = "", size = 20 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" className={`icon-animated icon-camera ${className}`}>
      <rect className="camera-body" x="3" y="6" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.5" fill="none"/>
      <circle className="camera-lens" cx="10" cy="11" r="2.5" stroke="currentColor" strokeWidth="1.5" fill="none"/>
      <path className="camera-flash" d="M7 6L6 4H4V6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  );
}

function IconChat({ className = "", size = 20 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" className={`icon-animated icon-chat ${className}`}>
      <path className="chat-bubble" d="M17 9C17 13 13.5 16 10 16L4 19L5 14C3 12.5 3 10 3 9C3 5 6.5 2 10 2C13.5 2 17 5 17 9Z" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinejoin="round"/>
      <circle className="chat-dot-1" cx="8" cy="9" r="1" fill="currentColor"/>
      <circle className="chat-dot-2" cx="12" cy="9" r="1" fill="currentColor"/>
    </svg>
  );
}

function IconX({ className = "", size = 20 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" className={`icon-animated icon-x ${className}`}>
      <path className="x-line-1" d="M4 4L16 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
      <path className="x-line-2" d="M16 4L4 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  );
}

type Creator = {
  username: string;
  fullName: string;
  avatar: string;
  bio: string;
  totalEarnings: number;
  totalDesigns: number;
  totalSales: number;
  joinedDate: string;
  specialty: string;
  verified?: boolean;
};

type SkinDesign = {
  id: string;
  name: string;
  creator: string;
  creatorAvatar?: string;
  creatorFullName?: string;
  creatorEarnings?: number;
  mood: string;
  colors: string[];
  likes: number;
  sales?: number;
  remixes?: number;
  featured?: boolean;
  trending?: boolean;
  price?: number;
  category?: string;
  description?: string;
};

const creators: Creator[] = [
  {
    username: "@lina",
    fullName: "Lina Evans",
    avatar: "LE",
    bio: "Award-winning designer specializing in holographic and iridescent finishes. Featured in Design Week 2024.",
    totalEarnings: 124500,
    totalDesigns: 47,
    totalSales: 12400,
    joinedDate: "2023-01",
    specialty: "Premium Holographic",
    verified: true,
  },
  {
    username: "@kae",
    fullName: "Kae Martinez",
    avatar: "KA",
    bio: "Nature-inspired designer creating earthy, organic card designs. 2x Featured Creator of the Month.",
    totalEarnings: 89200,
    totalDesigns: 38,
    totalSales: 8900,
    joinedDate: "2023-03",
    specialty: "Nature & Organic",
    verified: true,
  },
  {
    username: "@dels",
    fullName: "Delia Chen",
    avatar: "DE",
    bio: "Top-selling creator with expertise in iridescent foils and premium finishes. $200K+ in total earnings.",
    totalEarnings: 210300,
    totalDesigns: 62,
    totalSales: 21000,
    joinedDate: "2022-11",
    specialty: "Iridescent Premium",
    verified: true,
  },
  {
    username: "@nara",
    fullName: "Nara Kim",
    avatar: "NA",
    bio: "Liquid and fluid design specialist. Creating mesmerizing depth with gradient techniques.",
    totalEarnings: 289000,
    totalDesigns: 54,
    totalSales: 28900,
    joinedDate: "2022-09",
    specialty: "Liquid Gradients",
    verified: true,
  },
  {
    username: "@astro",
    fullName: "Astro Vega",
    avatar: "AS",
    bio: "Cosmic and stellar design master. Featured in 5 major design publications. $300K+ creator.",
    totalEarnings: 350000,
    totalDesigns: 71,
    totalSales: 35000,
    joinedDate: "2022-06",
    specialty: "Cosmic & Stellar",
    verified: true,
  },
];

const gallery: SkinDesign[] = [
  {
    id: "001",
    name: "Nebula Alloy",
    creator: "@lina",
    creatorAvatar: "LE",
    creatorFullName: "Lina Evans",
    creatorEarnings: 35960,
    mood: "Holographic Mesh",
    colors: ["#0fffc7", "#5918df"],
    likes: 2340,
    sales: 1240,
    remixes: 89,
    featured: true,
    trending: true,
    price: 29,
    category: "Premium",
    description: "A stunning holographic vinyl decal that shifts between cyan and purple. Premium finish that transforms any card.",
  },
  {
    id: "002",
    name: "Terra Melt",
    creator: "@kae",
    creatorAvatar: "KA",
    creatorFullName: "Kae Martinez",
    creatorEarnings: 21408,
    mood: "Earthy Glaze",
    colors: ["#f97316", "#fde68a"],
    likes: 1980,
    sales: 892,
    remixes: 156,
    trending: true,
    price: 24,
    category: "Nature",
    description: "Warm earth tones with a matte vinyl finish. Inspired by desert sunsets and natural textures. Easy to apply.",
  },
  {
    id: "003",
    name: "Chromatic Drift",
    creator: "@dels",
    creatorAvatar: "DE",
    creatorFullName: "Delia Chen",
    creatorEarnings: 71502,
    mood: "Iridescent Foil",
    colors: ["#67e8f9", "#a855f7"],
    likes: 2802,
    sales: 2103,
    remixes: 234,
    featured: true,
    trending: true,
    price: 34,
    category: "Premium",
    description: "Premium iridescent vinyl decal that shifts from cyan to purple. Precision-cut with holographic finish.",
  },
  {
    id: "004",
    name: "Noir Silk",
    creator: "@maro",
    creatorAvatar: "MA",
    mood: "Matte Black",
    colors: ["#0f172a", "#1e293b"],
    likes: 1470,
    sales: 654,
    remixes: 45,
    price: 19,
    category: "Minimal",
  },
  {
    id: "005",
    name: "Prism Bloom",
    creator: "@ciel",
    creatorAvatar: "CI",
    mood: "Pastel Gradient",
    colors: ["#a5b4fc", "#fbbf24"],
    likes: 2118,
    sales: 1456,
    remixes: 178,
    trending: true,
    price: 27,
    category: "Vibrant",
  },
  {
    id: "006",
    name: "Signal Noise",
    creator: "@beam",
    creatorAvatar: "BE",
    mood: "Glitch Sparks",
    colors: ["#f43f5e", "#22c55e"],
    likes: 1761,
    sales: 987,
    remixes: 123,
    price: 22,
    category: "Tech",
  },
  {
    id: "007",
    name: "Ocean Depth",
    creator: "@nara",
    creatorAvatar: "NA",
    mood: "Liquid Blue",
    colors: ["#06b6d4", "#3b82f6"],
    likes: 3245,
    sales: 2890,
    remixes: 312,
    featured: true,
    trending: true,
    price: 32,
    category: "Premium",
  },
  {
    id: "008",
    name: "Sunset Glow",
    creator: "@zara",
    creatorAvatar: "ZA",
    mood: "Warm Gradient",
    colors: ["#f97316", "#ec4899"],
    likes: 1890,
    sales: 1123,
    remixes: 167,
    trending: true,
    price: 25,
    category: "Vibrant",
  },
  {
    id: "009",
    name: "Neon Pulse",
    creator: "@lex",
    creatorAvatar: "LX",
    mood: "Cyber Electric",
    colors: ["#10b981", "#8b5cf6"],
    likes: 2567,
    sales: 1987,
    remixes: 245,
    price: 28,
    category: "Tech",
  },
  {
    id: "010",
    name: "Frost Bloom",
    creator: "@winter",
    creatorAvatar: "WI",
    mood: "Icy Elegance",
    colors: ["#e0e7ff", "#a78bfa"],
    likes: 1432,
    sales: 756,
    remixes: 98,
    price: 21,
    category: "Minimal",
  },
  {
    id: "011",
    name: "Cosmic Dust",
    creator: "@astro",
    creatorAvatar: "AS",
    mood: "Stellar Mesh",
    colors: ["#6366f1", "#ec4899"],
    likes: 2987,
    sales: 2234,
    remixes: 289,
    featured: true,
    trending: true,
    price: 35,
    category: "Premium",
  },
  {
    id: "012",
    name: "Forest Canopy",
    creator: "@earth",
    creatorAvatar: "EA",
    mood: "Organic Green",
    colors: ["#22c55e", "#84cc16"],
    likes: 1678,
    sales: 923,
    remixes: 134,
    price: 23,
    category: "Nature",
  }
];

function LandingPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [scrollProgress, setScrollProgress] = useState(0);
  const scrollRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);
  const lastMouseMoveRef = useRef<number>(0);

  useEffect(() => {
    // Initial page load animation - faster perceived load
    const timer = setTimeout(() => {
      setIsLoading(false);
      document.body.classList.add('loaded');
    }, 400); // Reduced from 800ms for faster perceived load

    // Enhanced Intersection Observer with advanced motion graphics
    const observerOptions = {
      threshold: [0, 0.05, 0.1, 0.2, 0.3, 0.5, 0.7],
      rootMargin: '0px 0px -100px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const ratio = entry.intersectionRatio;
        const isIntersecting = entry.isIntersecting;
        
        if (isIntersecting && ratio > 0.1) {
          // Use requestAnimationFrame for smoother animations
          requestAnimationFrame(() => {
            entry.target.classList.add('in-view');
            
            // Advanced stagger with wave pattern for more organic feel
            const children = entry.target.querySelectorAll('.scroll-reveal-child');
            children.forEach((child, i) => {
              // Wave-based delay with sine wave for natural flow
              const waveOffset = Math.sin(i * 0.8) * 15;
              const delay = i * 50 + waveOffset + Math.random() * 10;
              
              setTimeout(() => {
                requestAnimationFrame(() => {
                  (child as HTMLElement).classList.add('in-view');
                  // Apply advanced spring animation
                  (child as HTMLElement).style.animation = `childRevealSpring 1s cubic-bezier(0.34, 1.56, 0.64, 1) forwards`;
                  
                  // Add subtle scale morph for depth
                  (child as HTMLElement).style.transform = 'scale(1) translateZ(0)';
                });
              }, delay);
            });
            
            // Advanced section title reveal with rotation
            const sectionTitle = entry.target.querySelector('.section-title');
            const sectionDescription = entry.target.querySelector('.section-description');
            
            if (sectionTitle) {
              setTimeout(() => {
                requestAnimationFrame(() => {
                  sectionTitle.classList.add('in-view');
                  // Add blur-in effect
                  (sectionTitle as HTMLElement).style.animation = `revealRotate 1.2s cubic-bezier(0.34, 1.56, 0.64, 1) forwards`;
                });
              }, 100);
            }
            
            if (sectionDescription) {
              setTimeout(() => {
                requestAnimationFrame(() => {
                  sectionDescription.classList.add('in-view');
                  // Wave reveal animation
                  (sectionDescription as HTMLElement).style.animation = `waveReveal 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards`;
                });
              }, 350);
            }
            
            // Enhanced section glow effect with dynamic intensity
            if (entry.target.tagName === 'SECTION') {
              entry.target.classList.add('in-view');
              const sectionElement = entry.target as HTMLElement;
              
              // Add dynamic glow based on intersection ratio
              const glowIntensity = Math.min(1, ratio * 1.5);
              sectionElement.style.setProperty('--glow-opacity', `${glowIntensity}`);
            }
            
            // Trigger text split reveal for titles
            const splitTexts = entry.target.querySelectorAll('.text-reveal-split');
            splitTexts.forEach((text, i) => {
              setTimeout(() => {
                requestAnimationFrame(() => {
                  (text as HTMLElement).style.animation = `splitTextReveal 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) ${i * 0.05}s forwards`;
                });
              }, i * 50);
            });
          });
        } else if (!isIntersecting && ratio < 0.05) {
          // Reset animations when out of view (for re-triggering)
          entry.target.classList.remove('in-view');
          const children = entry.target.querySelectorAll('.scroll-reveal-child');
          children.forEach((child) => {
            (child as HTMLElement).classList.remove('in-view');
          });
        }
      });
    }, observerOptions);

    const elements = document.querySelectorAll('.scroll-reveal');
    elements.forEach((el) => observer.observe(el));

    // Ultra-smooth scroll with advanced inertia and momentum
    let lastScrollY = window.scrollY;
    let scrollVelocity = 0;
    let scrollAcceleration = 0;
    const velocityHistory: number[] = [];
    const maxHistoryLength = 8; // Increased for smoother averaging
    let lastTime = performance.now();
    
    const updateScrollProgress = () => {
      const now = performance.now();
      const deltaTime = Math.min((now - lastTime) / 16.67, 1); // Cap at 60fps
      lastTime = now;
      
      const scrolled = window.scrollY;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const progress = Math.min(100, Math.max(0, (scrolled / maxScroll) * 100));
      
      // Enhanced scroll velocity calculation with time-based smoothing
      const currentVelocity = (scrolled - lastScrollY) / Math.max(deltaTime, 0.016);
      velocityHistory.push(currentVelocity);
      if (velocityHistory.length > maxHistoryLength) {
        velocityHistory.shift();
      }
      
      // Weighted average for smoother velocity
      scrollVelocity = velocityHistory.reduce((sum, vel, idx) => {
        const weight = (idx + 1) / velocityHistory.length;
        return sum + vel * weight;
      }, 0) / velocityHistory.reduce((sum, _, idx) => sum + (idx + 1) / velocityHistory.length, 0);
      
      scrollAcceleration = currentVelocity - scrollVelocity;
      lastScrollY = scrolled;
      
      // Ultra-smooth interpolation with adaptive momentum
      const currentProgress = scrollRef.current;
      const diff = progress - currentProgress;
      const absVelocity = Math.abs(scrollVelocity);
      const absAccel = Math.abs(scrollAcceleration);
      
      // Enhanced adaptive momentum with smoother transitions
      let momentum = 0.12; // Base momentum for ultra-smooth feel
      if (absVelocity > 8) {
        momentum = 0.35; // Very fast scroll
      } else if (absVelocity > 5) {
        momentum = 0.28; // Fast scroll
      } else if (absVelocity > 2) {
        momentum = 0.20; // Medium scroll
      } else if (absVelocity > 0.5) {
        momentum = 0.15; // Slow scroll
      }
      
      // Smooth acceleration boost
      if (absAccel > 1.5) {
        momentum += 0.08;
      } else if (absAccel > 0.5) {
        momentum += 0.04;
      }
      
      // Apply smooth interpolation
      scrollRef.current = currentProgress + diff * momentum;
      setScrollProgress(scrollRef.current);
      
      // Apply velocity-based effects to elements
      document.documentElement.style.setProperty('--scroll-velocity', `${Math.min(10, absVelocity)}`);

      // Advanced multi-layer parallax effects with depth
      const parallaxSlow = document.querySelectorAll('.parallax-slow, .parallax-layer-1');
      const parallaxFast = document.querySelectorAll('.parallax-fast, .parallax-layer-2');
      const parallaxUltra = document.querySelectorAll('.parallax-layer-3');
      
      parallaxSlow.forEach((el) => {
        const speed = 0.12;
        const yPos = scrolled * speed;
        const xOffset = Math.sin(scrolled * 0.001) * 10;
        (el as HTMLElement).style.transform = `translate3d(${xOffset}px, ${yPos}px, 0) scale(1.01)`;
      });
      
      parallaxFast.forEach((el) => {
        const speed = 0.25;
        const yPos = scrolled * speed;
        const xOffset = Math.sin(scrolled * 0.0015) * 15;
        (el as HTMLElement).style.transform = `translate3d(${xOffset}px, ${yPos}px, 0) scale(1.02)`;
      });
      
      parallaxUltra.forEach((el) => {
        const speed = 0.4;
        const yPos = scrolled * speed;
        const xOffset = Math.sin(scrolled * 0.002) * 20;
        (el as HTMLElement).style.transform = `translate3d(${xOffset}px, ${yPos}px, 0) scale(1.03)`;
      });
      
      // Enhanced floating shapes parallax
      const floatingShapes = document.querySelectorAll('.floating-shape');
      floatingShapes.forEach((shape, index) => {
        const speed = 0.08 + (index * 0.05);
        const yPos = scrolled * speed;
        const rotation = scrolled * 0.1 * (index % 2 === 0 ? 1 : -1);
        (shape as HTMLElement).style.transform = `translate3d(0, ${yPos}px, 0) rotate(${rotation}deg)`;
      });

      // Advanced section effects with velocity-based scaling
      const sections = document.querySelectorAll('section');
      sections.forEach((section) => {
        const rect = section.getBoundingClientRect();
        const viewportHeight = window.innerHeight;
        const sectionTop = rect.top;
        const sectionHeight = rect.height;
        const sectionCenter = sectionTop + sectionHeight / 2;
        const viewportCenter = viewportHeight / 2;
        
        // Calculate distance from viewport center
        const distanceFromCenter = Math.abs(sectionCenter - viewportCenter);
        const maxDistance = viewportHeight / 2 + sectionHeight / 2;
        
        // Smooth opacity based on position
        let opacity = 1;
        if (sectionTop < viewportHeight && sectionTop > -sectionHeight) {
          opacity = Math.max(0.4, 1 - (distanceFromCenter / maxDistance) * 0.6);
        } else {
          opacity = sectionTop < 0 ? 0.3 : 0.4;
        }
        
        // Velocity-based scale effect for more dynamic feel
        const scale = 1 - (distanceFromCenter / maxDistance) * 0.05;
        const velocityScale = Math.min(1.02, 1 + Math.abs(scrollVelocity) * 0.001);
        
        (section as HTMLElement).style.opacity = opacity.toString();
        (section as HTMLElement).style.transform = `scale(${Math.min(scale, velocityScale)})`;
        (section as HTMLElement).style.transformOrigin = 'center top';
      });

      rafRef.current = requestAnimationFrame(updateScrollProgress);
    };

    // Ultra-smooth mouse tracking with enhanced interpolation
    const handleMouseMove = (e: MouseEvent) => {
      const now = performance.now();
      if (now - lastMouseMoveRef.current < 6) return; // ~166fps throttle for ultra-smooth feel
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
          
          // Ultra-smooth interpolation with adaptive lerp speed
          const currentXStr = (card as HTMLElement).style.getPropertyValue('--mouse-x') || '50%';
          const currentYStr = (card as HTMLElement).style.getPropertyValue('--mouse-y') || '50%';
          const currentX = parseFloat(currentXStr);
          const currentY = parseFloat(currentYStr);
          const targetX = 50 + moveX * 18; // Optimized range for smoother feel
          const targetY = 50 + moveY * 18;
          
          // Enhanced adaptive interpolation with smoother transitions
          const distanceX = Math.abs(targetX - currentX);
          const distanceY = Math.abs(targetY - currentY);
          
          // Ultra-smooth lerp with distance-based adaptation
          let lerpSpeedX = 0.25;
          let lerpSpeedY = 0.25;
          
          if (distanceX > 8) {
            lerpSpeedX = 0.35; // Fast when far
          } else if (distanceX > 4) {
            lerpSpeedX = 0.28; // Medium
          } else {
            lerpSpeedX = 0.18; // Slow when close for precision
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
          
          // Advanced 3D parallax effect with depth and perspective
          if (card.classList.contains('feature-card') || card.classList.contains('value-card') || card.classList.contains('gallery-item')) {
            const rotateY = moveX * 1.2; // Enhanced intensity for more immersive feel
            const rotateX = -moveY * 1.2;
            const translateZ = Math.abs(moveX) + Math.abs(moveY) * 15; // Dynamic depth
            
            // Ultra-smooth rotation interpolation with spring physics
            const currentRotY = parseFloat((card as HTMLElement).style.getPropertyValue('--rotate-y') || '0');
            const currentRotX = parseFloat((card as HTMLElement).style.getPropertyValue('--rotate-x') || '0');
            const currentZ = parseFloat((card as HTMLElement).style.getPropertyValue('--translate-z') || '0');
            
            // Adaptive lerp speed based on distance for natural motion
            const rotLerpSpeed = 0.25;
            const zLerpSpeed = 0.3;
            
            const newRotY = currentRotY + (rotateY - currentRotY) * rotLerpSpeed;
            const newRotX = currentRotX + (rotateX - currentRotX) * rotLerpSpeed;
            const newZ = currentZ + (translateZ - currentZ) * zLerpSpeed;
            
            (card as HTMLElement).style.setProperty('--rotate-y', `${newRotY}deg`);
            (card as HTMLElement).style.setProperty('--rotate-x', `${newRotX}deg`);
            (card as HTMLElement).style.setProperty('--translate-z', `${newZ}px`);
            
            // Apply 3D transform with perspective
            (card as HTMLElement).style.transform = `perspective(1000px) rotateY(${newRotY}deg) rotateX(${newRotX}deg) translateZ(${newZ}px)`;
            
            // Dynamic glow based on mouse position
            const glowIntensity = (Math.abs(moveX) + Math.abs(moveY)) * 0.3;
            (card as HTMLElement).style.setProperty('--glow-intensity', `${Math.min(1, glowIntensity)}`);
          }
        });
      });
    };

    // Smooth scroll for anchor links with offset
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

    // Start RAF-based scroll updates
    rafRef.current = requestAnimationFrame(updateScrollProgress);
    window.addEventListener('scroll', () => {
      // Trigger RAF updates on scroll
      if (!rafRef.current) {
        rafRef.current = requestAnimationFrame(updateScrollProgress);
      }
    }, { passive: true });
    
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('click', handleAnchorClick);

    // Keyboard navigation enhancement
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        // Close any open modals/overlays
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
        <Navbar />
        <Hero />
        <SocialProof />
        <ValueProposition />
        <Features />
        <WhatYouDesign />
        <DecalPossibilities />
        <Gallery />
        <CreatorShowcase />
        <DesignerJourney />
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

function LoadingScreen() {
  return (
    <div className="loading-screen">
      <div className="loading-content">
        <div className="loading-logo">
          <div className="logo-glyph" />
        </div>
        <div className="loading-text">GALX</div>
        <div className="loading-bar">
          <div className="loading-progress" />
        </div>
      </div>
    </div>
  );
}

function ScrollProgress({ progress }: { progress: number }) {
  return (
    <div className="scroll-progress-container">
      <div 
        className="scroll-progress-bar" 
        style={{ width: `${progress}%` }}
        role="progressbar"
        aria-valuenow={Math.round(progress)}
        aria-valuemin={0}
        aria-valuemax={100}
      />
    </div>
  );
}

function BackToTop() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsVisible(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!isVisible) return null;

  return (
    <button 
      className="back-to-top"
      onClick={scrollToTop}
      aria-label="Back to top"
    >
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <path d="M10 15V5M5 10L10 5L15 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    </button>
  );
}

function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [creditBalance, setCreditBalance] = useState<number | null>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, signOut: handleSignOut, isAuth } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Load credit balance for authenticated users
  useEffect(() => {
    if (isAuth && user) {
      getWalletSummary()
        .then((wallet) => setCreditBalance(wallet.balance))
        .catch(() => setCreditBalance(0));
    } else {
      setCreditBalance(null);
    }
  }, [isAuth, user]);

  // Close user menu when clicking outside
  useEffect(() => {
    if (!showUserMenu) return;
    
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('.user-menu-container')) {
        setShowUserMenu(false);
      }
    };
    
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [showUserMenu]);

  const handleSignOutClick = async () => {
    try {
      await handleSignOut();
      setShowUserMenu(false);
    } catch (error) {
      console.error('Failed to sign out:', error);
    }
  };

  const handleSignInClick = () => {
    navigate('/signin', { state: { from: location } });
  };

  return (
    <nav className={`nav ${scrolled ? 'nav-scrolled' : ''}`} role="navigation" aria-label="Main navigation">
      <Link to="/" className="nav-logo">
        <div className="logo-glyph" aria-hidden="true" />
        <span>GALX</span>
      </Link>
      <button 
        className="mobile-menu-toggle"
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        aria-label="Toggle menu"
        aria-expanded={mobileMenuOpen}
      >
        <span></span>
        <span></span>
        <span></span>
      </button>
      <div className={`nav-links ${mobileMenuOpen ? 'nav-links-open' : ''}`}>
        {location.pathname === '/' ? (
          <>
            <a href="#gallery" onClick={() => setMobileMenuOpen(false)}>Gallery</a>
            <a href="#features" onClick={() => setMobileMenuOpen(false)}>Features</a>
            <a href="#process" onClick={() => setMobileMenuOpen(false)}>Process</a>
          </>
        ) : null}
        {isAuth && (
          <Link to="/gallery" onClick={() => setMobileMenuOpen(false)}>My Gallery</Link>
        )}
        <Link to="/designer" onClick={() => setMobileMenuOpen(false)}>Designer</Link>
        <Link to="/marketplace" onClick={() => setMobileMenuOpen(false)}>Marketplace</Link>
        {isAuth && (
          <Link to="/seller" onClick={() => setMobileMenuOpen(false)}>Seller Dashboard</Link>
        )}
        <Link to="/support" onClick={() => setMobileMenuOpen(false)}>Support</Link>
      </div>
      {isAuth && user ? (
        <>
          {creditBalance !== null && (
            <Link 
              to="/credits" 
              className="nav-credits"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="View credit wallet"
            >
              <CreditDisplayCompact balance={creditBalance} />
            </Link>
          )}
        <div className="user-menu-container">
          <button 
            className="user-menu-button"
            onClick={() => setShowUserMenu(!showUserMenu)}
            aria-label="User menu"
            aria-expanded={showUserMenu}
          >
            <div className="user-avatar">
              {user.username?.[0]?.toUpperCase() || user.email[0].toUpperCase()}
            </div>
            <span className="user-name">{user.username || user.email.split('@')[0]}</span>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </button>
          {showUserMenu && (
            <div className="user-menu-dropdown">
              <div className="user-menu-header">
                <div className="user-menu-avatar">
                  {user.username?.[0]?.toUpperCase() || user.email[0].toUpperCase()}
                </div>
                <div>
                  <div className="user-menu-name">{user.fullName || user.username || user.email.split('@')[0]}</div>
                  <div className="user-menu-email">{user.email}</div>
                  <div className="user-menu-role">{user.role === 'admin' ? 'Admin' : 'Creator'}</div>
                </div>
              </div>
              <div className="user-menu-divider"></div>
              <Link to="/gallery" className="user-menu-item" onClick={() => setShowUserMenu(false)}>
                My Gallery
              </Link>
              <Link to="/designer" className="user-menu-item" onClick={() => setShowUserMenu(false)}>
                Designer
              </Link>
              <Link to="/marketplace" className="user-menu-item" onClick={() => setShowUserMenu(false)}>
                Marketplace
              </Link>
              <Link to="/seller" className="user-menu-item" onClick={() => setShowUserMenu(false)}>
                Seller Dashboard
              </Link>
              <Link to="/credits" className="user-menu-item" onClick={() => setShowUserMenu(false)}>
                <div className="flex items-center gap-2">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5" fill="none"/>
                    <path d="M8 4V8L10 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                  Credit Wallet
                  {creditBalance !== null && (
                    <span className="ml-auto text-xs text-slate-400">
                      {creditBalance.toLocaleString()} cr
                    </span>
                  )}
                </div>
              </Link>
              <div className="user-menu-divider"></div>
              <button className="user-menu-item" onClick={handleSignOutClick}>
                Sign Out
              </button>
            </div>
          )}
        </div>
        </>
      ) : (
        <button 
          className="btn btn-primary btn-nav" 
          onClick={handleSignInClick}
          aria-label="Sign in to your account"
        >
        Sign In
      </button>
      )}
    </nav>
  );
}

function Hero() {
  const cardRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!cardRef.current || !heroRef.current) return;
      
      const rect = cardRef.current.getBoundingClientRect();
      const heroRect = heroRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      
      // Ultra-smooth 3D rotation with enhanced interpolation and physics-based motion
      const rotateX = (y - centerY) / 10; // More responsive rotation
      const rotateY = (centerX - x) / 10;
      const scale = 1.08; // Enhanced scale for more immersive effect
      
      // Calculate mouse position relative to hero section with smooth interpolation
      const heroX = (e.clientX - heroRect.left) / heroRect.width;
      const heroY = (e.clientY - heroRect.top) / heroRect.height;
      
      // Use requestAnimationFrame for ultra-smooth interpolation
      requestAnimationFrame(() => {
        if (!cardRef.current) return;
        
        // Get current rotation values from CSS custom properties for smoother interpolation
        const currentRotX = parseFloat(cardRef.current.style.getPropertyValue('--rotate-x') || '0');
        const currentRotY = parseFloat(cardRef.current.style.getPropertyValue('--rotate-y') || '0');
        
        // Enhanced smooth interpolation with adaptive lerp speed based on distance
        const distanceX = Math.abs(rotateX - currentRotX);
        const distanceY = Math.abs(rotateY - currentRotY);
        
        // Adaptive lerp speed - faster when far, slower when close for precision
        let lerpSpeedX = 0.22;
        let lerpSpeedY = 0.22;
        
        if (distanceX > 5) {
          lerpSpeedX = 0.35; // Fast when far
        } else if (distanceX > 2) {
          lerpSpeedX = 0.28; // Medium
        } else {
          lerpSpeedX = 0.15; // Slow when close for precision
        }
        
        if (distanceY > 5) {
          lerpSpeedY = 0.35;
        } else if (distanceY > 2) {
          lerpSpeedY = 0.28;
        } else {
          lerpSpeedY = 0.15;
        }
        
        // Apply smooth interpolation
        const smoothRotX = currentRotX + (rotateX - currentRotX) * lerpSpeedX;
        const smoothRotY = currentRotY + (rotateY - currentRotY) * lerpSpeedY;
        
        // Enhanced 3D transform with ultra-smooth perspective and depth
        cardRef.current.style.setProperty('--rotate-x', `${smoothRotX}`);
        cardRef.current.style.setProperty('--rotate-y', `${smoothRotY}`);
        cardRef.current.style.transform = `perspective(1200px) rotateX(${smoothRotX}deg) rotateY(${smoothRotY}deg) scale3d(${scale}, ${scale}, ${scale}) translateZ(40px)`;
      });
      
      // Enhanced dynamic glow with smooth interpolation
      const glowIntensity = Math.abs(rotateX) + Math.abs(rotateY);
      const currentGlow = parseFloat(cardRef.current.style.getPropertyValue('--glow-intensity') || '0');
      const targetGlow = Math.min(glowIntensity * 0.45, 1);
      const smoothGlow = currentGlow + (targetGlow - currentGlow) * 0.2;
      
      cardRef.current.style.setProperty('--glow-intensity', `${smoothGlow}`);
      cardRef.current.style.setProperty('--mouse-x', `${heroX * 100}%`);
      cardRef.current.style.setProperty('--mouse-y', `${heroY * 100}%`);
      
      // Ultra-smooth floating shapes movement with enhanced parallax and depth
      const shapes = heroRef.current.querySelectorAll('.floating-shape');
      shapes.forEach((shape, index) => {
        // Different speeds for depth perception
        const speed = (index + 1) * 0.3;
        const depth = (index + 1) * 0.2; // Depth multiplier
        const offsetX = (heroX - 0.5) * 80 * speed * depth;
        const offsetY = (heroY - 0.5) * 80 * speed * depth;
        
        // Smooth interpolation for shapes with requestAnimationFrame
        requestAnimationFrame(() => {
          const currentTransform = (shape as HTMLElement).style.transform;
          const currentX = parseFloat(currentTransform.match(/translate\(([^,]+)px/)?.[1] || '0');
          const currentY = parseFloat(currentTransform.match(/translate\([^,]+,([^)]+)\)/)?.[1] || '0');
          
          // Adaptive lerp speed based on distance
          const distanceX = Math.abs(offsetX - currentX);
          const distanceY = Math.abs(offsetY - currentY);
          const shapeLerp = distanceX > 10 || distanceY > 10 ? 0.2 : 0.12;
          
          const smoothX = currentX + (offsetX - currentX) * shapeLerp;
          const smoothY = currentY + (offsetY - currentY) * shapeLerp;
          
          // Add subtle rotation based on movement
          const rotation = (smoothX + smoothY) * 0.1;
          
          (shape as HTMLElement).style.transform = `translate(${smoothX}px, ${smoothY}px) rotate(${rotation}deg)`;
        });
      });
    };

    const handleMouseLeave = () => {
      if (cardRef.current) {
        cardRef.current.style.transform = 'perspective(1200px) rotateX(0) rotateY(0) scale3d(1, 1, 1) translateZ(0)';
        cardRef.current.style.setProperty('--glow-intensity', '0');
      }
      
      // Reset floating shapes
      if (heroRef.current) {
        const shapes = heroRef.current.querySelectorAll('.floating-shape');
        shapes.forEach((shape) => {
          (shape as HTMLElement).style.transform = '';
        });
      }
    };

    // Enhanced magnetic effect for buttons with smooth interpolation
    const handleMagneticMove = (e: MouseEvent) => {
      requestAnimationFrame(() => {
        const magneticElements = document.querySelectorAll('.magnetic-element');
        magneticElements.forEach((element) => {
          const rect = element.getBoundingClientRect();
          const x = e.clientX - (rect.left + rect.width / 2);
          const y = e.clientY - (rect.top + rect.height / 2);
          const distance = Math.sqrt(x * x + y * y);
          const maxDistance = 120; // Increased magnetic field
          
          if (distance < maxDistance) {
            const force = Math.pow((maxDistance - distance) / maxDistance, 1.5); // Smooth falloff curve
            const moveX = x * force * 0.4; // Increased movement
            const moveY = y * force * 0.4;
            
            // Get current transform for smooth interpolation
            const currentTransform = (element as HTMLElement).style.transform;
            const currentX = parseFloat(currentTransform.match(/translate\(([^,]+)px/)?.[1] || '0');
            const currentY = parseFloat(currentTransform.match(/translate\([^,]+,([^)]+)\)/)?.[1] || '0');
            
            // Smooth interpolation
            const lerpSpeed = 0.25;
            const smoothX = currentX + (moveX - currentX) * lerpSpeed;
            const smoothY = currentY + (moveY - currentY) * lerpSpeed;
            
            (element as HTMLElement).style.transform = `translate(${smoothX}px, ${smoothY}px)`;
            
            // Update mouse position for glow effect
            const elementX = (e.clientX - rect.left) / rect.width;
            const elementY = (e.clientY - rect.top) / rect.height;
            (element as HTMLElement).style.setProperty('--mouse-x', `${elementX * 100}%`);
            (element as HTMLElement).style.setProperty('--mouse-y', `${elementY * 100}%`);
          } else {
            // Smooth return to center
            const currentTransform = (element as HTMLElement).style.transform;
            const currentX = parseFloat(currentTransform.match(/translate\(([^,]+)px/)?.[1] || '0');
            const currentY = parseFloat(currentTransform.match(/translate\([^,]+,([^)]+)\)/)?.[1] || '0');
            
            if (Math.abs(currentX) > 0.1 || Math.abs(currentY) > 0.1) {
              const lerpSpeed = 0.2;
              const smoothX = currentX * (1 - lerpSpeed);
              const smoothY = currentY * (1 - lerpSpeed);
              (element as HTMLElement).style.transform = `translate(${smoothX}px, ${smoothY}px)`;
            } else {
              (element as HTMLElement).style.transform = '';
            }
          }
        });
      });
    };

    const card = cardRef.current;
    const hero = heroRef.current;
    
    if (card && hero) {
      hero.addEventListener('mousemove', handleMouseMove);
      hero.addEventListener('mouseleave', handleMouseLeave);
      document.addEventListener('mousemove', handleMagneticMove);
    }

    return () => {
      if (hero) {
        hero.removeEventListener('mousemove', handleMouseMove);
        hero.removeEventListener('mouseleave', handleMouseLeave);
      }
      document.removeEventListener('mousemove', handleMagneticMove);
    };
  }, []);

  return (
    <header className="hero" ref={heroRef}>
      <div className="hero-background">
        <div className="floating-shape floating-shape-1" />
        <div className="floating-shape floating-shape-2" />
        <div className="floating-shape floating-shape-3" />
      </div>
      <div className="hero-grid">
        <div className="hero-copy">
          <span className="eyebrow eyebrow-animate">
            <span className="eyebrow-dot" />
            Premium Vinyl Decals
          </span>
          <h1 className="hero-title">
            <span className="title-line">Premium vinyl decals.</span>
            <span className="title-line">Design that transforms</span>
            <span className="title-line">any credit card.</span>
          </h1>
          <p className="hero-subtitle">
            Design custom vinyl decals with holographic foils, matte textures, and precision patterns. 
            Create physical products that customers apply to their cards. Publish to a gallery tuned for conversion.
          </p>
          <div className="hero-actions">
            <button className="btn btn-primary btn-hero-primary magnetic-element" aria-label="Start creating your card design">
              <span>Start a Drop</span>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M6 12L10 8L6 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
            <button className="btn btn-secondary btn-hero-secondary magnetic-element" aria-label="Preview a sample card design">
              Preview Sample
            </button>
          </div>
          <div className="hero-stats">
            <div className="stat-item scroll-reveal-child">
              <AnimatedNumber value={12000} suffix="+" className="stat-value" duration={1800} />
              <div className="stat-label">Active Creators</div>
            </div>
            <div className="stat-item scroll-reveal-child">
              <AnimatedNumber value={48000} suffix="+" className="stat-value" duration={2000} />
              <div className="stat-label">Skins Designed</div>
            </div>
            <div className="stat-item scroll-reveal-child">
              <AnimatedNumber value={98} suffix="%" className="stat-value" duration={1600} />
              <div className="stat-label">Satisfaction</div>
            </div>
          </div>
        </div>
        <div className="hero-visual parallax-layer-3">
          <div className="card-3d" ref={cardRef}>
            <div className="card-glow" />
            <div className="card-chip" />
            <div className="card-details">
              <div className="card-number">4920 •••• •••• 8291</div>
              <div className="card-meta">
                <span>Lina.Eth</span>
                <span>EXP 09/28</span>
              </div>
            </div>
            <div className="card-shine" />
          </div>
          <div className="hero-badge">
            <div className="badge-icon">
              <IconSparkle size={20} />
            </div>
            <div>
              <div className="badge-label">Featured Design</div>
              <div className="badge-value">Nebula Alloy</div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

function SocialProof() {
  return (
    <section className="social-proof scroll-reveal">
      <div className="social-proof-content">
        <div className="proof-item">
          <div className="proof-icon">
            <IconTrophy size={32} />
          </div>
          <div className="proof-text">
            <strong>Design Award 2024</strong>
            <span>Best Creative Tool</span>
          </div>
        </div>
        <div className="proof-divider" />
        <div className="proof-item">
          <div className="proof-icon">
            <IconStar size={32} filled />
          </div>
          <div className="proof-text">
            <strong>4.9/5 Rating</strong>
            <span>2,400+ Reviews</span>
          </div>
        </div>
        <div className="proof-divider" />
        <div className="proof-item">
          <div className="proof-icon">
            <IconRocket size={32} />
          </div>
          <div className="proof-text">
            <strong>Trusted by 500+</strong>
            <span>Leading Brands</span>
          </div>
        </div>
        <div className="proof-divider" />
        <div className="proof-item">
          <div className="proof-icon">
            <IconPalette size={32} />
          </div>
          <div className="proof-text">
            <strong>12K+ Creators</strong>
            <span>Active Community</span>
          </div>
        </div>
        <div className="proof-divider" />
        <div className="proof-item">
          <div className="proof-icon">
            <IconMoney size={32} />
          </div>
          <div className="proof-text">
            <strong>$2.4M+ Earned</strong>
            <span>By Creators</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function ValueProposition() {
  return (
    <section className="value-prop scroll-reveal">
      <div className="value-prop-content">
        <div className="value-prop-header">
          <span className="eyebrow">Why Choose GALX</span>
          <h2 className="section-title">
            Everything you need to create<br />
            <span className="title-accent">stunning card designs.</span>
          </h2>
          <p className="section-description" style={{ marginTop: '20px' }}>
            Join a thriving community of 12,000+ creators. Share designs, remix templates, 
            and earn together. Built for creators, by creators.
          </p>
        </div>
        <div className="value-grid">
          <div className="value-card">
            <div className="value-icon">
              <IconLightning size={48} />
            </div>
            <h3>Lightning Fast</h3>
            <p>Design and publish in minutes, not days. Our streamlined workflow gets your skins to market faster.</p>
          </div>
          <div className="value-card">
            <div className="value-icon">
              <IconPalette size={48} />
            </div>
            <h3>Unlimited Creativity</h3>
            <p>Access premium vinyl materials, holographic foils, matte textures, and custom patterns. No design experience required.</p>
          </div>
          <div className="value-card">
            <div className="value-icon">
              <IconMoney size={48} />
            </div>
            <h3>Earn More</h3>
            <p>Keep 100% of your royalties. No hidden fees. We handle fulfillment, you keep the profit.</p>
          </div>
          <div className="value-card">
            <div className="value-icon">
              <IconCheck size={48} />
            </div>
            <h3>Precision Fit</h3>
            <p>Every decal is designed to fit perfectly on any credit card. Automatic validation ensures proper alignment with chip windows and card numbers.</p>
          </div>
          <div className="value-card">
            <div className="value-icon">
              <IconGlobe size={48} />
            </div>
            <h3>Global Reach</h3>
            <p>Ship decals worldwide from day one. We handle international logistics, packaging, and delivery.</p>
          </div>
          <div className="value-card">
            <div className="value-icon">
              <IconLock size={48} />
            </div>
            <h3>Secure & Private</h3>
            <p>Bank-level encryption. Your designs and customer data are always protected.</p>
          </div>
          <div className="value-card">
            <div className="value-icon">
              <IconSparkle size={48} />
            </div>
            <h3>Thriving Community</h3>
            <p>Join 12K+ creators sharing designs, remixing templates, and building together. Get feedback, inspiration, and support.</p>
          </div>
          <div className="value-card">
            <div className="value-icon">
              <IconRocket size={48} />
            </div>
            <h3>Remix & Resell</h3>
            <p>Purchase community designs, customize them, and resell. Earn from your remixes while supporting fellow creators.</p>
          </div>
          <div className="value-card">
            <div className="value-icon">
              <IconStar size={48} filled />
            </div>
            <h3>Featured Showcase</h3>
            <p>Top designs get featured in our gallery, driving traffic and sales. Get discovered by thousands of potential customers.</p>
          </div>
        </div>
        <div className="value-cta">
          <button className="btn btn-primary btn-large">
            <span>Start Creating Now</span>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M7 4L13 10L7 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          <button className="btn btn-secondary btn-large">Watch Demo</button>
        </div>
      </div>
    </section>
  );
}

function Features() {
  return (
    <section id="features" className="section scroll-reveal">
      <div className="section-header">
        <span className="eyebrow">Design Tools</span>
        <h2 className="section-title">
          Premium vinyl decals.<br />
          <span className="title-accent">Precision-cut results.</span>
        </h2>
        <p className="section-description">
          Design vinyl decals with precision. Choose from premium materials, create custom patterns, 
          and preview your designs before production. Every decal is precision-cut and ready to ship.
        </p>
      </div>
      <div className="grid-3">
        <FeatureCard 
          number="01"
          iconType="sparkle"
          title="Design Vinyl Decals"
          desc="Create custom decals with holographic foils, matte textures, and precision patterns. Preview how your design looks on a card before production."
          gradient="gradient-1"
        />
        <FeatureCard 
          number="02"
          iconType="ruler"
          title="Precision Cutting"
          desc="Laser-precise cuts that fit perfectly around chip windows, card numbers, and logos. Every decal is cut to exact specifications."
          gradient="gradient-2"
        />
        <FeatureCard 
          number="03"
          iconType="package"
          title="Production & Shipping"
          desc="We cut from premium vinyl, pack professionally, and ship worldwide. You keep creative control and royalties. Zero inventory risk."
          gradient="gradient-3"
        />
      </div>
    </section>
  );
}

function FeatureCard({ number, iconType, title, desc, gradient }: { 
  number: string, 
  iconType: 'sparkle' | 'ruler' | 'package', 
  title: string, 
  desc: string,
  gradient: string 
}) {
  const renderIcon = () => {
    switch (iconType) {
      case 'sparkle':
        return <IconSparkle size={40} />;
      case 'ruler':
        return <IconRuler size={40} />;
      case 'package':
        return <IconPackage size={40} />;
      default:
        return <IconSparkle size={40} />;
    }
  };

  return (
    <div className={`feature-card ${gradient}`}>
      <div className="feature-number">{number}</div>
      <div className="feature-icon">{renderIcon()}</div>
      <h3>{title}</h3>
      <p>{desc}</p>
      <div className="feature-arrow">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
          <path d="M7 4L13 10L7 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>
    </div>
  );
}

function WhatYouDesign() {
  return (
    <section className="what-you-design scroll-reveal">
      <div className="what-you-design-content">
        <div className="what-you-design-visual">
          <div className="design-showcase-card">
            <div className="showcase-card-glow" />
            <div className="showcase-card-chip" />
            <div className="showcase-card-number">4920 •••• •••• 8291</div>
            <div className="showcase-card-meta">
              <span>Lina.Eth</span>
              <span>EXP 09/28</span>
            </div>
            <div className="showcase-card-shine" />
            <div className="showcase-decal-overlay">
              <div className="decal-pattern" />
            </div>
          </div>
          <div className="design-showcase-badge">
            <IconSparkle size={16} />
            <span>Premium Vinyl Decal</span>
          </div>
        </div>
        <div className="what-you-design-copy">
          <span className="eyebrow">What You're Designing</span>
          <h2 className="section-title">
            Premium vinyl decals.<br />
            <span className="title-accent">Infinite possibilities.</span>
          </h2>
          <p className="section-description">
            Design custom vinyl decals that transform any credit card into a work of art. 
            Your designs are precision-cut from premium materials and shipped directly to customers. 
            Every decal is a physical product that customers apply to their cards—no printing, no hassle, just pure design.
          </p>
          <div className="what-you-design-features">
            <div className="design-feature">
              <IconCheck size={24} />
              <div>
                <h4>Premium Vinyl Materials</h4>
                <p>Holographic, matte, gloss, and textured finishes. Professional-grade vinyl that lasts</p>
              </div>
            </div>
            <div className="design-feature">
              <IconCheck size={24} />
              <div>
                <h4>Precision Cut & Apply</h4>
                <p>Laser-precise cuts that fit perfectly. Easy application with no bubbles or wrinkles</p>
              </div>
            </div>
            <div className="design-feature">
              <IconCheck size={24} />
              <div>
                <h4>Designer Freedom</h4>
                <p>Create gradients, patterns, textures, and effects. Your creativity is the only limit</p>
              </div>
            </div>
          </div>
          <div className="what-you-design-cta">
            <button className="btn btn-primary btn-large">
              <span>Start Designing Decals</span>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M7 4L13 10L7 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function DecalPossibilities() {
  const possibilities = [
    {
      icon: <IconSparkle size={32} />,
      title: "Holographic Finishes",
      desc: "Iridescent vinyl that shifts colors in the light. Create mesmerizing depth with premium holographic materials.",
      gradient: "gradient-1"
    },
    {
      icon: <IconPalette size={32} />,
      title: "Matte & Gloss Textures",
      desc: "Choose from matte, gloss, or satin finishes. Mix textures to create sophisticated layered designs.",
      gradient: "gradient-2"
    },
    {
      icon: <IconRuler size={32} />,
      title: "Precision Patterns",
      desc: "Design intricate patterns, geometric shapes, and custom graphics. Laser-precise cutting brings your vision to life.",
      gradient: "gradient-3"
    },
    {
      icon: <IconLightning size={32} />,
      title: "Gradient Effects",
      desc: "Create smooth color transitions, multi-color blends, and dynamic gradients. Premium vinyl holds color perfectly.",
      gradient: "gradient-1"
    },
    {
      icon: <IconGlobe size={32} />,
      title: "Custom Shapes",
      desc: "Design around chip windows, card numbers, and logos. Precision-cut decals fit perfectly on any card.",
      gradient: "gradient-2"
    },
    {
      icon: <IconPackage size={32} />,
      title: "Easy Application",
      desc: "Premium adhesive ensures bubble-free application. Your designs arrive ready to apply in minutes.",
      gradient: "gradient-3"
    }
  ];

  return (
    <section className="decal-possibilities scroll-reveal">
      <div className="section-header">
        <span className="eyebrow">What's Possible</span>
        <h2 className="section-title">
          Premium vinyl decals.<br />
          <span className="title-accent">Infinite creative freedom.</span>
        </h2>
        <p className="section-description">
          Design with premium vinyl materials that offer endless possibilities. From holographic foils to matte textures, 
          your creativity is the only limit. Every decal is precision-cut and professionally finished.
        </p>
      </div>
      <div className="possibilities-grid">
        {possibilities.map((item, index) => (
          <div key={index} className={`possibility-card ${item.gradient} scroll-reveal`} style={{ animationDelay: `${index * 0.1}s` }}>
            <div className="possibility-icon">{item.icon}</div>
            <h3>{item.title}</h3>
            <p>{item.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function DesignerJourney() {
  const steps = [
    {
      number: "01",
      title: "Design Your Decal",
      desc: "Use our advanced editor to create your vinyl decal design. Experiment with gradients, patterns, textures, and effects. Preview how it looks on a card in real-time.",
      icon: <IconPalette size={40} />
    },
    {
      number: "02",
      title: "Choose Materials",
      desc: "Select from premium vinyl options: holographic, matte, gloss, or textured finishes. Each material offers unique visual properties and application characteristics.",
      icon: <IconSparkle size={40} />
    },
    {
      number: "03",
      title: "Precision Production",
      desc: "We laser-cut your design from premium vinyl with pixel-perfect accuracy. Every decal is inspected for quality and precision before shipping.",
      icon: <IconRuler size={40} />
    },
    {
      number: "04",
      title: "Ship & Earn",
      desc: "Your decals are packaged professionally and shipped worldwide. You earn royalties on every sale while we handle fulfillment and logistics.",
      icon: <IconPackage size={40} />
    }
  ];

  return (
    <section className="designer-journey scroll-reveal">
      <div className="section-header">
        <span className="eyebrow">The Designer Journey</span>
        <h2 className="section-title">
          From concept to decal.<br />
          <span className="title-accent">Your creative process.</span>
        </h2>
        <p className="section-description">
          See how designers go from idea to physical product. Every step is designed to give you maximum creative freedom 
          while we handle the technical complexity of production and fulfillment.
        </p>
      </div>
      <div className="journey-steps">
        {steps.map((step, index) => (
          <div key={index} className="journey-step scroll-reveal" style={{ animationDelay: `${index * 0.15}s` }}>
            <div className="journey-step-number">{step.number}</div>
            <div className="journey-step-icon">{step.icon}</div>
            <div className="journey-step-content">
              <h3>{step.title}</h3>
              <p>{step.desc}</p>
            </div>
            {index < steps.length - 1 && (
              <div className="journey-connector">
                <svg width="2" height="60" viewBox="0 0 2 60" fill="none">
                  <path d="M1 0L1 60" stroke="url(#gradient)" strokeWidth="2" strokeLinecap="round"/>
                  <defs>
                    <linearGradient id="gradient" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#7ce7c6" />
                      <stop offset="100%" stopColor="#8fa7ff" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

function Gallery() {
  const totalSales = gallery.reduce((sum, item) => sum + (item.sales || 0), 0);
  const totalRemixes = gallery.reduce((sum, item) => sum + (item.remixes || 0), 0);
  const totalEarnings = gallery.reduce((sum, item) => sum + ((item.price || 0) * (item.sales || 0) * 0.7), 0);

  return (
    <section id="gallery" className="section scroll-reveal">
      <div className="section-header">
        <span className="eyebrow">Community Gallery</span>
        <h2 className="section-title">
          Credit card designs that sell.<br />
          <span className="title-accent">Created by artists, for artists.</span>
        </h2>
        <p className="section-description">
          Every design in our gallery is a real vinyl decal created by our community. 
          These are actual premium decals that customers receive and apply to their cards. 
          Browse designs, remix templates, or create your own. Each decal is precision-cut and ready to ship.
        </p>
        <div className="gallery-stats">
          <div className="gallery-stat-item scroll-reveal-child">
            <AnimatedNumber value={gallery.length} suffix="+" className="gallery-stat-value" duration={1500} />
            <div className="gallery-stat-label">Decal Designs</div>
          </div>
          <div className="gallery-stat-item scroll-reveal-child">
            <AnimatedNumber value={totalSales} suffix="+" className="gallery-stat-value" duration={1800} />
            <div className="gallery-stat-label">Decals Sold</div>
          </div>
          <div className="gallery-stat-item scroll-reveal-child">
            <AnimatedNumber value={totalRemixes} suffix="+" className="gallery-stat-value" duration={1700} />
            <div className="gallery-stat-label">Remixes</div>
          </div>
          <div className="gallery-stat-item scroll-reveal-child">
            <AnimatedNumber value={totalEarnings / 1000} prefix="$" suffix="K+" className="gallery-stat-value" duration={2000} decimals={0} />
            <div className="gallery-stat-label">Creator Earnings</div>
          </div>
          <div className="gallery-stat-item scroll-reveal-child">
            <AnimatedNumber value={12} suffix="+" className="gallery-stat-value" duration={1400} />
            <div className="gallery-stat-label">Vinyl Types</div>
          </div>
        </div>
      </div>
      <div className="gallery-grid">
        {gallery.map((item, index) => (
          <GalleryItem key={item.id} item={item} index={index} />
        ))}
      </div>
    </section>
  );
}

function GalleryItem({ item, index }: { item: SkinDesign, index: number }) {
  return (
    <div 
      className={`gallery-item scroll-reveal ${item.featured ? 'gallery-item-featured' : ''} ${item.trending ? 'gallery-item-trending' : ''}`}
      style={{ animationDelay: `${index * 0.1}s` }}
    >
      {(item.featured || item.trending) && (
        <div className="gallery-badges">
          {item.featured && (
            <span className="gallery-badge gallery-badge-featured">
              <IconSparkle size={12} />
              Featured
            </span>
          )}
          {item.trending && (
            <span className="gallery-badge gallery-badge-trending">
              <IconRocket size={12} />
              Trending
            </span>
          )}
        </div>
      )}
      <div className="gallery-preview">
        <div 
          className="gallery-card-visual"
          style={{
            background: `linear-gradient(135deg, ${item.colors[0]}, ${item.colors[1]})`,
          }}
        >
          <div className="card-chip-mini" />
          <div className="card-shimmer" />
        </div>
        <div className="gallery-overlay-content">
          <button className="btn-gallery-action" aria-label="View details">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M9 1V17M1 9H17" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </button>
          <button className="btn-gallery-action" aria-label="Add to favorites">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M3 9L7 13L15 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>
      </div>
      <div className="gallery-details">
        <div className="gallery-header">
          <div>
            <h4>{item.name}</h4>
            {item.category && (
              <span className="gallery-category">{item.category}</span>
            )}
          </div>
          <span className="gallery-mood">{item.mood}</span>
        </div>
        <div className="gallery-creator-section">
          <div className="gallery-creator-avatar">
            {item.creatorAvatar || item.creator.charAt(1).toUpperCase()}
          </div>
          <div className="gallery-creator-info">
            <span className="gallery-creator">{item.creator}</span>
            {item.creatorFullName && (
              <span className="gallery-creator-name">{item.creatorFullName}</span>
            )}
            {item.creatorEarnings && (
              <span className="gallery-creator-earnings">${(item.creatorEarnings / 1000).toFixed(0)}K earned</span>
            )}
          </div>
        </div>
        {item.description && (
          <p className="gallery-description">{item.description}</p>
        )}
        <div className="gallery-metrics">
          <div className="gallery-metric">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M7 12L3.08 7.5C1.5 5.5 1.5 2.5 3.5 1C4.5 0.5 5.5 0.75 6.5 1.5L7 2L7.5 1.5C8.5 0.75 9.5 0.5 10.5 1C12.5 2.5 12.5 5.5 10.92 7.5L7 12Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span>{item.likes.toLocaleString()}</span>
          </div>
          {item.sales !== undefined && (
            <div className="gallery-metric">
              <IconMoney size={14} />
              <span>{item.sales.toLocaleString()}</span>
            </div>
          )}
          {item.remixes !== undefined && (
            <div className="gallery-metric">
              <IconPalette size={14} />
              <span>{item.remixes}</span>
            </div>
          )}
        </div>
        {item.price !== undefined && (
          <div className="gallery-price">
            <span className="gallery-price-amount">${item.price}</span>
            <span className="gallery-price-label">per design</span>
          </div>
        )}
        <div className="gallery-palette">
          {item.colors.map((color, i) => (
            <span key={i} style={{ background: color }} />
          ))}
        </div>
      </div>
    </div>
  );
}

function Process() {
  return (
    <section id="process" className="section scroll-reveal">
      <div className="section-header">
        <span className="eyebrow">How It Works</span>
        <h2 className="section-title">
          From concept to decal.<br />
          <span className="title-accent">In three simple steps.</span>
        </h2>
      </div>
      <div className="process-steps">
        <div className="process-step scroll-reveal">
          <div className="step-number">01</div>
          <div className="step-content">
            <h3>Design</h3>
            <p>Use our advanced editor to create your vinyl decal. Choose materials, apply gradients, patterns, and effects with real-time preview.</p>
          </div>
        </div>
        <div className="process-connector" />
        <div className="process-step scroll-reveal">
          <div className="step-number">02</div>
          <div className="step-content">
            <h3>Validate</h3>
            <p>Our system automatically checks fit and alignment. Get instant feedback on chip windows, card numbers, and precision cutting requirements.</p>
          </div>
        </div>
        <div className="process-connector" />
        <div className="process-step scroll-reveal">
          <div className="step-number">03</div>
          <div className="step-content">
            <h3>Launch</h3>
            <p>Publish to your gallery or ours. We handle precision cutting from premium vinyl, packaging, and shipping. You earn royalties on every sale.</p>
          </div>
        </div>
      </div>
      <div className="process-cta">
        <button className="btn btn-primary btn-large">Get Started Free</button>
      </div>
    </section>
  );
}

function CreatorShowcase() {
  const topCreators = creators.slice(0, 4);

  return (
    <section className="creator-showcase scroll-reveal">
      <div className="section-header">
        <span className="eyebrow">Creator Success Stories</span>
        <h2 className="section-title">
          Real creators. Real earnings.<br />
          <span className="title-accent">Real credit cards.</span>
        </h2>
        <p className="section-description">
          Meet the artists designing physical credit card skins that customers actually receive. 
          These creators have built successful businesses designing custom card finishes.
        </p>
      </div>
      <div className="creator-grid">
        {topCreators.map((creator, index) => (
          <div key={creator.username} className="creator-card scroll-reveal" style={{ animationDelay: `${index * 0.1}s` }}>
            <div className="creator-card-header">
              <div className="creator-avatar-large">
                {creator.avatar}
                {creator.verified && (
                  <div className="creator-verified">
                    <IconCheck size={14} />
                  </div>
                )}
              </div>
              <div className="creator-info">
                <div className="creator-name-row">
                  <h4>{creator.fullName}</h4>
                  {creator.verified && <span className="creator-badge-verified">Verified</span>}
                </div>
                <p className="creator-username">{creator.username}</p>
                <p className="creator-specialty">{creator.specialty}</p>
              </div>
            </div>
            <p className="creator-bio">{creator.bio}</p>
            <div className="creator-metrics">
              <div className="creator-metric">
                <AnimatedNumber value={creator.totalEarnings / 1000} prefix="$" suffix="K" className="creator-metric-value" duration={1800} decimals={0} />
                <div className="creator-metric-label">Total Earnings</div>
              </div>
              <div className="creator-metric">
                <AnimatedNumber value={creator.totalDesigns} className="creator-metric-value" duration={1500} />
                <div className="creator-metric-label">Decal Designs</div>
              </div>
              <div className="creator-metric">
                <AnimatedNumber value={creator.totalSales} suffix="+" className="creator-metric-value" duration={2000} />
                <div className="creator-metric-label">Decals Sold</div>
              </div>
            </div>
            <div className="creator-joined">
              <span>Joined {new Date(creator.joinedDate + "-01").toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Testimonials() {
  const testimonials = [
    {
      name: "Lina Evans",
      role: "Top Creator",
      company: "@lina",
      avatar: "LE",
      earnings: "$124K+",
      text: "I've earned over $124K designing vinyl decals. The platform makes it so easy—I just design, and GALX handles precision cutting and shipping. My customers love the premium vinyl quality!",
      rating: 5,
      verified: true,
    },
    {
      name: "Delia Chen",
      role: "Premium Designer",
      company: "@dels",
      avatar: "DE",
      earnings: "$210K+",
      text: "As a designer, I love that I'm creating actual physical decals. Every design I sell becomes a premium vinyl skin that transforms someone's card. The creative possibilities are endless—holographic, matte, textured—and I keep 85%!",
      rating: 5,
      verified: true,
    },
    {
      name: "Astro Vega",
      role: "Featured Creator",
      company: "@astro",
      avatar: "AS",
      earnings: "$350K+",
      text: "I've built a full-time business designing vinyl decals. The creative freedom is incredible—I can experiment with holographic foils, matte finishes, and custom patterns. The remix feature lets me build on others' work. Best decision I ever made!",
      rating: 5,
      verified: true,
    }
  ];

  return (
    <section className="testimonials scroll-reveal">
      <div className="section-header">
        <span className="eyebrow">Creator Success Stories</span>
        <h2 className="section-title">
          Real earnings from real designs.<br />
          <span className="title-accent">See what's possible.</span>
        </h2>
        <p className="section-description">
          These creators are designing premium vinyl decals that customers receive and apply to their cards. 
          Every testimonial includes real earnings from actual decal sales. See what's possible with premium vinyl materials.
        </p>
      </div>
      <div className="testimonials-grid">
        {testimonials.map((testimonial, index) => (
          <div key={index} className="testimonial-card scroll-reveal" style={{ animationDelay: `${index * 0.1}s` }}>
            <div className="testimonial-rating">
              {Array.from({ length: testimonial.rating }).map((_, i) => (
                <span key={i}>
                  <IconStar size={18} filled />
                </span>
              ))}
            </div>
            <p className="testimonial-text">"{testimonial.text}"</p>
            <div className="testimonial-author">
              <div className="testimonial-avatar">{testimonial.avatar}</div>
              <div>
                <div className="testimonial-name-row">
                  <div className="testimonial-name">{testimonial.name}</div>
                  {testimonial.verified && (
                    <div className="testimonial-verified">
                      <IconCheck size={12} />
                    </div>
                  )}
                </div>
                <div className="testimonial-role">{testimonial.role} • {testimonial.company}</div>
                {testimonial.earnings && (
                  <div className="testimonial-earnings">{testimonial.earnings} earned</div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function PricingPreview() {
  return (
    <section className="pricing-preview scroll-reveal">
      <div className="pricing-content">
        <div className="pricing-header">
          <span className="eyebrow">Simple Pricing</span>
          <h2 className="section-title">
            Start free. Scale as you grow.<br />
            <span className="title-accent">No hidden fees.</span>
          </h2>
        </div>
        <div className="pricing-cards">
          <div className="pricing-card">
            <div className="pricing-badge">Most Popular</div>
            <h3>Creator</h3>
            <div className="pricing-price">
              <span className="price-amount">$0</span>
              <span className="price-period">/month</span>
            </div>
            <ul className="pricing-features">
              <li>✓ Unlimited designs</li>
              <li>✓ Basic templates</li>
              <li>✓ 70% royalty rate</li>
              <li>✓ Community gallery</li>
              <li>✓ Email support</li>
            </ul>
            <button className="btn btn-primary btn-large">Start Free</button>
          </div>
          <div className="pricing-card pricing-card-featured">
            <div className="pricing-badge featured">Best Value</div>
            <h3>Pro</h3>
            <div className="pricing-price">
              <span className="price-amount">$29</span>
              <span className="price-period">/month</span>
            </div>
            <ul className="pricing-features">
              <li>✓ Everything in Creator</li>
              <li>✓ Premium templates</li>
              <li>✓ 85% royalty rate</li>
              <li>✓ Advanced effects</li>
              <li>✓ Priority support</li>
              <li>✓ Custom branding</li>
            </ul>
            <button className="btn btn-primary btn-large">Start Pro Trial</button>
          </div>
          <div className="pricing-card">
            <div className="pricing-badge">Enterprise</div>
            <h3>Studio</h3>
            <div className="pricing-price">
              <span className="price-amount">Custom</span>
            </div>
            <ul className="pricing-features">
              <li>✓ Everything in Pro</li>
              <li>✓ White-label options</li>
              <li>✓ 90% royalty rate</li>
              <li>✓ API access</li>
              <li>✓ Dedicated support</li>
              <li>✓ Volume discounts</li>
            </ul>
            <button className="btn btn-secondary btn-large">Contact Sales</button>
          </div>
        </div>
        <div className="pricing-note">
          <p>All plans include free shipping, no setup fees, and 30-day money-back guarantee.</p>
        </div>
      </div>
    </section>
  );
}

function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      question: "How long does it take to receive my cards?",
      answer: "Standard shipping takes 5-7 business days. Express shipping (2-3 days) is available for an additional fee. International orders typically take 10-14 business days."
    },
    {
      question: "What card issuers do you support?",
      answer: "We support all major issuers including Visa, Mastercard, American Express, and Discover. Our system automatically validates designs against each issuer's specifications."
    },
    {
      question: "Can I sell my designs in your marketplace?",
      answer: "Yes! You can publish your designs to our community gallery where other creators can purchase and remix them. You earn royalties on every sale."
    },
    {
      question: "Do I need design experience to use GALX?",
      answer: "Not at all! Our intuitive editor includes templates, drag-and-drop tools, and AI-powered suggestions. Many successful creators started with zero design experience."
    },
    {
      question: "What's your return policy?",
      answer: "We offer a 30-day money-back guarantee on all plans. If you're not satisfied, contact us within 30 days for a full refund, no questions asked."
    },
    {
      question: "How do royalties work?",
      answer: "You set the price for your designs. When someone purchases, you receive your royalty percentage (70-90% depending on your plan) directly to your account. Payments are processed weekly."
    }
  ];

  return (
    <section className="faq scroll-reveal">
      <div className="faq-content">
        <div className="section-header">
          <span className="eyebrow">Got Questions?</span>
          <h2 className="section-title">
            Everything you need to know.<br />
            <span className="title-accent">All in one place.</span>
          </h2>
        </div>
        <div className="faq-list">
          {faqs.map((faq, index) => (
            <div key={index} className={`faq-item ${openIndex === index ? 'open' : ''}`}>
              <button 
                className="faq-question"
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
              >
                <span>{faq.question}</span>
                <svg 
                  className="faq-icon" 
                  width="20" 
                  height="20" 
                  viewBox="0 0 20 20" 
                  fill="none"
                >
                  <path 
                    d="M5 7.5L10 12.5L15 7.5" 
                    stroke="currentColor" 
                    strokeWidth="2" 
                    strokeLinecap="round" 
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
              <div className="faq-answer">
                <p>{faq.answer}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="faq-cta">
          <p>Still have questions?</p>
          <button className="btn btn-secondary">Contact Support</button>
        </div>
      </div>
    </section>
  );
}

function FinalCTA() {
  return (
    <section className="final-cta scroll-reveal">
      <div className="final-cta-content">
        <div className="final-cta-badge">Limited Time</div>
        <h2 className="final-cta-title">
          Ready to create your first design?
        </h2>
        <p className="final-cta-subtitle">
          Join 12,000+ creators already designing premium vinyl decals. Start free, no credit card required.
        </p>
        <div className="final-cta-actions">
          <button className="btn btn-primary btn-large btn-cta-primary">
            <span>Start Creating Free</span>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M7 4L13 10L7 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          <button className="btn btn-secondary btn-large">Schedule Demo</button>
        </div>
        <div className="final-cta-trust">
          <div className="trust-item">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M10 1L12.5 7.5L19 8L14 12.5L15.5 19L10 15.5L4.5 19L6 12.5L1 8L7.5 7.5L10 1Z" fill="currentColor"/>
            </svg>
            <span>No credit card required</span>
          </div>
          <div className="trust-item">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M10 1L12.5 7.5L19 8L14 12.5L15.5 19L10 15.5L4.5 19L6 12.5L1 8L7.5 7.5L10 1Z" fill="currentColor"/>
            </svg>
            <span>30-day money-back guarantee</span>
          </div>
          <div className="trust-item">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M10 1L12.5 7.5L19 8L14 12.5L15.5 19L10 15.5L4.5 19L6 12.5L1 8L7.5 7.5L10 1Z" fill="currentColor"/>
            </svg>
            <span>Cancel anytime</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuth } = useAuth();
  const isLandingPage = location.pathname === '/';

  const handleGetStarted = () => {
    if (isAuth) {
      navigate('/designer');
    } else {
      navigate('/signup');
    }
  };

  return (
    <footer className="footer-section scroll-reveal">
      <div className="footer-content">
        <div className="footer-brand">
          <Link to="/" className="footer-logo-link">
            <div className="logo-glyph" />
            <div>
              <div className="footer-brand-name">GALX</div>
              <div className="footer-tagline">Premium vinyl decals for credit cards</div>
            </div>
          </Link>
        </div>
        <div className="footer-links">
          <div className="footer-column">
            <h5>Product</h5>
            {isLandingPage ? (
              <>
                <a href="#features">Features</a>
                <a href="#gallery">Gallery</a>
                <a href="#process">Process</a>
                <a href="#pricing">Pricing</a>
              </>
            ) : (
              <>
                <Link to="/#features">Features</Link>
                {isAuth && <Link to="/gallery">My Gallery</Link>}
                {isAuth && <Link to="/designer">Designer</Link>}
                {isAuth && <Link to="/marketplace">Marketplace</Link>}
                {!isAuth && <Link to="/#gallery">Gallery</Link>}
                {!isAuth && <Link to="/#process">Process</Link>}
                {!isAuth && <Link to="/#pricing">Pricing</Link>}
              </>
            )}
          </div>
          <div className="footer-column">
            <h5>Platform</h5>
            {isAuth ? (
              <>
                <Link to="/gallery">My Gallery</Link>
                <Link to="/designer">Designer</Link>
                <Link to="/marketplace">Marketplace</Link>
              </>
            ) : (
              <>
                <Link to="/signin">Sign In</Link>
                <Link to="/signup">Sign Up</Link>
                <Link to="/">Learn More</Link>
              </>
            )}
          </div>
          <div className="footer-column">
            <h5>Resources</h5>
            {isLandingPage ? (
              <>
                <a href="#features">Features</a>
                <a href="#process">How It Works</a>
                <a href="#pricing">Pricing</a>
                <a href="#faq">FAQ</a>
                <Link to="/support">Support</Link>
              </>
            ) : (
              <>
                <Link to="/">Home</Link>
                <Link to="/#process">How It Works</Link>
                <Link to="/#pricing">Pricing</Link>
                <Link to="/#faq">FAQ</Link>
                <Link to="/support">Support</Link>
              </>
            )}
          </div>
        </div>
        <div className="footer-cta">
          <h5>Ready to start?</h5>
          <button className="btn btn-primary" onClick={handleGetStarted}>
            {isAuth ? 'Go to Designer' : 'Get Started'}
          </button>
          <div className="footer-social">
            <a href="#" aria-label="Twitter">
              <IconX size={18} />
            </a>
            <a href="#" aria-label="Instagram">
              <IconCamera size={18} />
            </a>
            <a href="#" aria-label="Discord">
              <IconChat size={18} />
            </a>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <div>© 2025 GALX. All rights reserved.</div>
        <div className="footer-legal">
          <Link to="/privacy">Privacy</Link>
          <Link to="/terms">Terms</Link>
          <a href="#cookies">Cookies</a>
        </div>
      </div>
    </footer>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/signin" element={<SignIn />} />
        <Route path="/signup" element={<SignUp />} />
        <Route
          path="/designer"
          element={
            <ProtectedRoute>
              <CardDesigner />
            </ProtectedRoute>
          }
        />
        <Route
          path="/marketplace"
          element={
            <ProtectedRoute>
              <Marketplace />
            </ProtectedRoute>
          }
        />
        <Route
          path="/seller"
          element={
            <ProtectedRoute>
              <SellerDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/gallery"
          element={
            <ProtectedRoute>
              <PersonalGallery />
            </ProtectedRoute>
          }
        />
        <Route
          path="/credits"
          element={
            <ProtectedRoute>
              <Credits />
            </ProtectedRoute>
          }
        />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/support" element={<Support />} />
        <Route path="/support/article/:id" element={<ArticleDetail />} />
        
        {/* Admin Routes with Layout */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute requireRole="admin">
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="orders/:orderId" element={<AdminOrderDetail />} />
          <Route path="analytics" element={<AdminAnalytics />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="reports" element={<AdminReports />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>
        <Route
          path="/order/:setId"
          element={
            <ProtectedRoute>
              <OrderDecal />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders/:orderId/confirmation"
          element={
            <ProtectedRoute>
              <OrderConfirmation />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders"
          element={
            <ProtectedRoute>
              <OrderHistory />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders/:orderId/tracking"
          element={
            <ProtectedRoute>
              <OrderTracking />
            </ProtectedRoute>
          }
        />
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
