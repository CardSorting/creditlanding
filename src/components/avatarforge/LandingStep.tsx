import React, { useState, useEffect, useRef, useMemo, memo, Suspense, lazy } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Button } from './Button';
import { Sparkles, Zap, Palette, Users, Shield, Repeat2, ArrowRightLeft, User } from 'lucide-react';
import { NavigationHeader } from './NavigationHeader';
import { LazyArtImage } from './LazyArtImage';

// Import images
import heroBg from '../../generated_images/abstract_digital_art_transformation_background.png';
import cyberpunkImg from '../../generated_images/cyberpunk_style_avatar_portrait.png';
import oilImg from '../../generated_images/renaissance_oil_painting_style_avatar.png';
import animeImg from '../../generated_images/anime_style_avatar_portrait.png';
import pixarImg from '../../generated_images/3d_pixar_style_avatar.png';
import minimalImg from '../../generated_images/minimal_vector_avatar_style.png';
import fashionImg from '../../generated_images/high-fashion_editorial_portrait.png';
import watercolorImg from '../../generated_images/watercolor_impressionist_avatar.png';
import vaporwaveImg from '../../generated_images/vaporwave_retro_aesthetic_avatar.png';
import comicImg from '../../generated_images/ink_comic_line_art_avatar.png';
import fantasyImg from '../../generated_images/fantasy_draped-light_portrait.png';

interface LandingStepProps {
  onStart: () => void;
}

// Ambient Background Component - Optimized
const AmbientBackground = memo(() => {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const { scrollYProgress } = useScroll();
  
  const y1 = useTransform(scrollYProgress, [0, 1], [0, -200]);
  const y2 = useTransform(scrollYProgress, [0, 1], [0, -400]);
  const rotate = useTransform(scrollYProgress, [0, 1], [0, 45]);
  const rotateReverse = useTransform(scrollYProgress, [0, 1], [0, -45]);

  // Pre-calculate particle positions - reduced from 15 to 5
  const particles = useMemo(() => 
    Array.from({ length: 5 }).map(() => ({
      x: Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1920),
      y: Math.random() * (typeof window !== 'undefined' ? window.innerHeight : 1080),
      delay: Math.random() * 2,
      duration: 4 + Math.random() * 4,
    })), []
  );

  useEffect(() => {
    let rafId: number | null = null;
    let lastUpdate = 0;
    const throttleMs = 32; // Reduced from 16ms to 32ms for better performance

    const handleMouseMove = (e: MouseEvent) => {
      const now = Date.now();
      if (now - lastUpdate < throttleMs) return;
      lastUpdate = now;

      if (rafId) cancelAnimationFrame(rafId);
      
      rafId = requestAnimationFrame(() => {
        setMousePosition({ x: e.clientX, y: e.clientY });
      });
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden bg-black -z-10">
      <div className="absolute inset-0 bg-gradient-to-b from-indigo-950/20 via-black to-black" />

      <motion.div
        animate={{
          x: mousePosition.x * 0.05,
          y: mousePosition.y * 0.05,
        }}
        style={{ y: y1, rotate, willChange: "transform" }}
        transition={{ type: "spring", damping: 50, stiffness: 50, mass: 2 }}
        className="absolute top-[-10%] left-[-10%] w-[800px] h-[800px] bg-gradient-to-r from-purple-800/30 to-blue-900/30 rounded-full blur-[60px] mix-blend-screen"
      />
      
      <motion.div
        animate={{
          x: mousePosition.x * -0.08,
          y: mousePosition.y * -0.08,
        }}
        style={{ y: y2, rotate: rotateReverse, willChange: "transform" }}
        transition={{ type: "spring", damping: 40, stiffness: 40, mass: 1.5 }}
        className="absolute bottom-[-20%] right-[-10%] w-[1000px] h-[1000px] bg-gradient-to-l from-fuchsia-900/20 to-cyan-900/20 rounded-full blur-[70px] mix-blend-screen"
      />

      {particles.map((particle, i) => (
        <motion.div
          key={i}
          initial={{
            opacity: 0,
            scale: 0,
            x: particle.x,
            y: particle.y,
          }}
          animate={{
            opacity: [0, 0.6, 0],
            scale: [0, 1.2, 0],
          }}
          transition={{
            duration: particle.duration,
            repeat: Infinity,
            ease: "easeInOut",
            delay: particle.delay,
          }}
          style={{ willChange: "transform, opacity" }}
          className="absolute w-1 h-1 bg-white rounded-full shadow-[0_0_10px_rgba(255,255,255,0.8)]"
        />
      ))}

      <div 
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)`,
          backgroundSize: '60px 60px',
          maskImage: 'radial-gradient(circle at center, black, transparent 80%)'
        }} 
      />
    </div>
  );
});

AmbientBackground.displayName = 'AmbientBackground';

// Section Divider Component
function SectionDivider({ direction = "down" }: { direction?: "up" | "down" }) {
  const isDown = direction === "down";

              return (
    <motion.div
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      className="relative h-32 bg-gradient-to-b from-black via-black to-black overflow-hidden"
    >
      <motion.div
        animate={{ opacity: [0.3, 0.6, 0.3] }}
        transition={{ duration: 1.5, repeat: Infinity }}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-px bg-gradient-to-r from-transparent via-purple-500 to-transparent blur-lg"
      />

      <svg
        viewBox="0 0 1200 100"
        className="w-full h-full"
        preserveAspectRatio="none"
      >
        <motion.path
          d={
            isDown
              ? "M0,0 Q300,50 600,50 T1200,50 L1200,100 L0,100 Z"
              : "M0,50 Q300,0 600,0 T1200,0 L1200,100 L0,100 Z"
          }
          fill="url(#dividerGradient)"
          initial={{ pathLength: 0, opacity: 0 }}
          whileInView={{ pathLength: 1, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        />
        <defs>
          <linearGradient id="dividerGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgb(24,24,27)" stopOpacity="0.3" />
            <stop offset="50%" stopColor="rgb(24,24,27)" stopOpacity="1" />
            <stop offset="100%" stopColor="rgb(0,0,0)" stopOpacity="1" />
          </linearGradient>
        </defs>
      </svg>

      <motion.div
        initial={{ scaleX: 0, opacity: 0 }}
        whileInView={{ scaleX: 1, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ delay: 0.15, duration: 0.5, ease: "easeOut" }}
        className="absolute top-1/2 -translate-y-1/2 w-80 h-0.5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-transparent via-purple-500 to-transparent"
      />
    </motion.div>
  );
}

// Hero Section - Optimized with shared scroll values
function HeroSection({ onStart, scrollValues }: { onStart: () => void; scrollValues?: { y: any; opacity: any; scale: any } }) {
  const { scrollY } = useScroll();
  const y = scrollValues?.y || useTransform(scrollY, [0, 1000], [0, 400]);
  const opacity = scrollValues?.opacity || useTransform(scrollY, [0, 500], [1, 0]);
  const scale = scrollValues?.scale || useTransform(scrollY, [0, 1000], [1, 1.2]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
        delayChildren: 0.15,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30, filter: "blur(10px)" },
    visible: {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      transition: {
        duration: 0.5,
        ease: [0.4, 0, 0.2, 1] as const,
      },
    },
  };

  return (
    <section className="relative min-h-screen w-full overflow-hidden flex items-center justify-center bg-black/0 perspective-[1000px] pt-16 md:pt-20">
      <motion.div style={{ y, scale }} className="absolute inset-0 z-0">
        <LazyArtImage
          src={heroBg}
          alt="Digital Transformation Background"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/50 to-black" />
      </motion.div>

      <div className="container relative z-10 px-4 md:px-6 flex flex-col items-center text-center">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          style={{ opacity }}
          className="w-full max-w-5xl"
        >
          <motion.div variants={itemVariants} className="mb-8 flex justify-center">
            <motion.div
              whileHover={{ scale: 1.05, boxShadow: "0 0 20px rgba(121, 40, 202, 0.4)" }}
              whileTap={{ scale: 0.95 }}
              className="group flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/5 border border-white/10 backdrop-blur-xl hover:bg-white/10 hover:border-purple-500/50 transition-all cursor-pointer shadow-[0_8px_32px_rgba(0,0,0,0.2)]"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-500 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-purple-500"></span>
          </span>
              <span className="text-sm font-medium text-white/90 tracking-wide">AI-Powered Avatar Generation v2.0</span>
            </motion.div>
          </motion.div>

          <motion.div variants={itemVariants} className="mb-8 lg:mb-12 relative">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-gradient-to-r from-indigo-500/20 via-purple-500/20 to-cyan-500/20 blur-[35px] -z-10 rounded-full" style={{ willChange: "transform", transform: "translateZ(0)", contain: "layout style paint" }} />
            
            <h1 className="text-6xl md:text-8xl lg:text-[7rem] xl:text-[8rem] font-bold tracking-tighter text-white leading-[0.95] md:leading-[0.9]">
              <span className="block text-white/40 font-serif italic text-4xl md:text-6xl lg:text-7xl mb-2 font-light tracking-normal">Redefine yourself</span>
              <span className="block bg-clip-text text-transparent bg-gradient-to-b from-white via-white to-white/50">Transform</span>
              <div className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-8">
                 <span>Reality</span>
                 <motion.span 
                    className="relative inline-flex items-center justify-center w-[1.5em] h-[0.6em] md:h-[0.8em] rounded-full overflow-hidden border border-white/20 bg-white/5 backdrop-blur-md mx-2"
                    whileHover={{ width: "2.5em" }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                 >
                    <motion.span 
                      className="absolute inset-0 bg-gradient-to-r from-purple-500 via-purple-500 to-pink-500 opacity-80"
                      animate={{ backgroundPosition: ["0% 50%", "100% 50%"] }}
                      transition={{ duration: 1.5, repeat: Infinity, repeatType: "mirror" }}
                    />
                    <span className="relative text-2xl md:text-4xl font-sans text-white font-bold tracking-widest z-10">AI</span>
                 </motion.span>
                 <span className="font-serif italic font-light text-purple-400">Into Art</span>
              </div>
        </h1>
          </motion.div>

          <motion.p
            variants={itemVariants}
            className="text-lg md:text-xl text-white/60 max-w-2xl mx-auto mb-12 leading-relaxed font-light tracking-wide"
          >
            Create studio-quality avatars in seconds. From <span className="text-white font-medium border-b border-purple-500/50">Cyberpunk neon</span> to <span className="text-white font-medium border-b border-pink-500/50">Renaissance elegance</span>, express your digital identity through next-generation AI portraiture.
          </motion.p>

          <motion.div variants={itemVariants} className="mb-20">
            {/* Glow effect behind button */}
            <motion.div
              animate={{
                scale: [1, 1.05, 1],
                opacity: [0.5, 0.8, 0.5],
              }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              className="absolute left-1/2 -translate-x-1/2 w-80 h-80 bg-gradient-to-r from-purple-500/30 via-fuchsia-500/30 to-cyan-500/30 rounded-full blur-[50px] pointer-events-none -z-10"
            />
            
            <motion.div
              whileHover={{ scale: 1.08, boxShadow: "0 25px 80px rgba(168, 85, 247, 0.6)" }}
              whileTap={{ scale: 0.96 }}
              animate={{ 
                y: [0, -5, 0],
              }}
              transition={{ 
                y: { duration: 2, repeat: Infinity, ease: "easeInOut" }
              }}
              className="inline-block relative"
            >
              {/* Pulsing ring */}
              <motion.div
                animate={{
                  scale: [1, 1.2, 1],
                  opacity: [0.5, 0, 0.5],
                }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute inset-0 rounded-full border-4 border-purple-400"
              />
              
              <Button 
                variant="magical" 
                size="lg"
                onClick={onStart}
                icon={<Sparkles className="w-6 h-6" />}
                className="h-20 px-14 text-xl bg-gradient-to-r from-purple-500 via-fuchsia-500 to-cyan-500 text-white hover:from-purple-400 hover:via-fuchsia-400 hover:to-cyan-400 rounded-full font-black shadow-[0_15px_50px_rgba(168,85,247,0.5)] hover:shadow-[0_20px_70px_rgba(168,85,247,0.8)] transition-all duration-300 relative overflow-hidden group border-2 border-white/20"
              >
                <span className="relative z-10 flex items-center gap-3">
                  Create Your Avatar Now
                </span>
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-white/30 to-transparent"
                  animate={{ x: [-300, 300] }}
                  transition={{ duration: 2, repeat: Infinity, repeatDelay: 0.5 }}
                />
              </Button>
            </motion.div>
            
            <motion.p
              variants={itemVariants}
              className="text-base text-white/50 mt-5 font-medium tracking-wide"
            >
              ✨ 100% Free • No Login Required • Ready in 60 Seconds
            </motion.p>
          </motion.div>

          <motion.div
            variants={itemVariants}
            className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full max-w-4xl mx-auto"
          >
            {[
              { label: "Avatars Created", value: "10K+" },
              { label: "Generation Time", value: "< 2s" },
              { label: "Art Styles", value: "50+" },
              { label: "Privacy", value: "Secure" },
            ].map((stat, i) => (
              <motion.div 
                key={i}
                whileHover={{ y: -5 }}
                className="p-4 rounded-2xl text-center flex flex-col items-center justify-center border-t border-l border-white/10 border-b-0 border-r-0 bg-gradient-to-br from-white/5 to-transparent backdrop-blur-md"
              >
                <p className="font-bold text-white text-2xl mb-1">{stat.value}</p>
                <p className="text-xs uppercase tracking-widest text-white/40 font-medium">{stat.label}</p>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
        </div>

      <motion.div
        style={{ opacity }}
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 1, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 cursor-pointer pointer-events-none"
      >
        <div className="w-[1px] h-12 bg-gradient-to-b from-transparent via-white/50 to-transparent" />
        <span className="text-[10px] uppercase tracking-[0.3em] text-white/40 font-medium mt-2">
          Scroll
        </span>
      </motion.div>
      </section>
  );
}

// Art Style Gallery
const artStyles = [
  {
    id: 1,
    name: "Anime",
    image: animeImg,
    description: "Soft shading, stylized proportions, vivid personality",
    category: "Illustration",
    accentColor: "from-pink-500 to-purple-600"
  },
  {
    id: 2,
    name: "Studio Ghibli",
    image: oilImg,
    description: "Hand-painted charm with warm, cinematic palettes",
    category: "Classic",
    accentColor: "from-amber-500 to-orange-600"
  },
  {
    id: 3,
    name: "Pixar 3D",
    image: pixarImg,
    description: "Rounded forms, subtle lighting, animated-film presence",
    category: "3D",
    accentColor: "from-blue-500 to-cyan-600"
  },
  {
    id: 4,
    name: "Minimal Vector",
    image: minimalImg,
    description: "Bold lines, modern flat design, graphic simplicity",
    category: "Digital",
    accentColor: "from-green-500 to-emerald-600"
  },
  {
    id: 5,
    name: "Cyberpunk",
    image: cyberpunkImg,
    description: "Vibrant highlights, holographic textures, edgy sci-fi energy",
    category: "Sci-Fi",
    accentColor: "from-indigo-500 to-cyan-600"
  },
  {
    id: 6,
    name: "Fashion Editorial",
    image: fashionImg,
    description: "High-contrast lighting, elegant composition, couture flair",
    category: "Fashion",
    accentColor: "from-rose-500 to-pink-600"
  },
  {
    id: 7,
    name: "Watercolor",
    image: watercolorImg,
    description: "Loose brushwork with organic color bleeding",
    category: "Fine Art",
    accentColor: "from-blue-400 to-purple-500"
  },
  {
    id: 8,
    name: "Vaporwave",
    image: vaporwaveImg,
    description: "Dreamy gradients, 80s/90s surrealism, soft neon haze",
    category: "Retro",
    accentColor: "from-pink-500 to-blue-500"
  },
  {
    id: 9,
    name: "Comic Ink",
    image: comicImg,
    description: "Bold outlines, dramatic shading, expressive detail",
    category: "Illustration",
    accentColor: "from-yellow-500 to-orange-600"
  },
  {
    id: 10,
    name: "Fantasy Light",
    image: fantasyImg,
    description: "Glowing ambient light, mystical atmosphere",
    category: "Fantasy",
    accentColor: "from-purple-500 to-violet-600"
  }
];

const ArtStyleGallery = memo(() => {
  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  });

  const y = useTransform(scrollYProgress, [0, 1], [100, -100]);
  const opacity = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0, 1, 1, 0]);

  return (
    <section id="styles" ref={containerRef} className="py-24 lg:py-40 bg-black relative overflow-hidden perspective-[2000px]">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
         <motion.div 
            style={{ y: useTransform(scrollYProgress, [0, 1], [0, -200]) }}
            className="absolute top-0 right-0 w-[600px] h-[600px] bg-purple-500/10 rounded-full blur-[60px]"
         />
         <motion.div 
            style={{ y: useTransform(scrollYProgress, [0, 1], [0, 200]) }}
            className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[60px]"
         />
      </div>
      
      <div className="container px-4 md:px-6 lg:px-8 max-w-[1600px] mx-auto relative z-10">
        <div className="text-center max-w-4xl mx-auto mb-20 lg:mb-32">
          <motion.div style={{ opacity, y }}>
            <h2 className="text-5xl md:text-7xl lg:text-8xl font-bold text-transparent bg-clip-text bg-gradient-to-b from-white to-white/40 mb-8 tracking-tight">
              Find Your Style
          </h2>
            <p className="text-xl md:text-2xl text-gray-400 leading-relaxed max-w-3xl mx-auto font-light">
              A curated library of distinctive art directions— <br className="hidden sm:block" />
              <span className="text-white font-medium">each crafted to help you express your vibe, your identity, your aesthetic.</span>
            </p>
          </motion.div>
              </div>
              
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-6 lg:gap-8 perspective-[1000px]">
          {artStyles.map((style, index) => (
            <motion.div
                      key={style.id}
              initial={{ opacity: 0, y: 100, rotateX: 10 }}
              whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ 
                delay: index * 0.05, 
                duration: 0.8,
                type: "spring",
                bounce: 0.3
              }}
              onHoverStart={() => setHoveredId(style.id)}
              onHoverEnd={() => setHoveredId(null)}
              whileHover={{ 
                y: -20,
                scale: 1.05,
                zIndex: 50,
                transition: { duration: 0.4, ease: "easeOut" }
              }}
              className="group relative aspect-[3/4] rounded-3xl overflow-hidden cursor-pointer bg-gray-900 shadow-2xl transform-gpu"
            >
              {/* Image - Lazy loaded with hover effect */}
              <div className="w-full h-full overflow-hidden">
                <LazyArtImage
                  src={style.image}
                  alt={style.name}
                  className={`w-full h-full object-cover transition-transform duration-700 ${
                    hoveredId === style.id ? 'scale-115' : 'scale-100'
                  }`}
                  rootMargin="50px"
                />
              </div>
              
              {/* Cinematic Gradient Overlay */}
              <div className={`absolute inset-0 bg-gradient-to-t ${style.accentColor.replace('from-', 'from-').replace('to-', 'to-')} opacity-0 group-hover:opacity-40 mix-blend-overlay transition-opacity duration-500`} />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-60 group-hover:opacity-90 transition-opacity duration-500" />
              
              {/* Glass Reflection Effect */}
              <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

              <div className="absolute bottom-0 left-0 w-full p-6 flex flex-col justify-end h-full transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500 ease-out">
                <motion.div
                   initial={{ opacity: 0.8, y: 0 }}
                   animate={{ 
                      opacity: hoveredId === style.id ? 1 : 0.8,
                      y: hoveredId === style.id ? 0 : 10
                   }}
                >
                   <span className="inline-block px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-white/90 bg-white/10 backdrop-blur-md rounded-full mb-3 border border-white/10 shadow-lg">
                     {style.category}
                   </span>
                   <h3 className="text-2xl font-bold text-white mb-2 leading-tight">
                        {style.name}
                      </h3>
                   <div className="h-0 overflow-hidden group-hover:h-auto transition-all duration-500">
                      <p className="text-sm text-gray-300 pt-2 border-t border-white/10 mt-2 leading-relaxed font-light">
                    {style.description}
                  </p>
                </div>
                </motion.div>
              </div>
            </motion.div>
          ))}
        </div>
        </div>
      </section>
  );
});

ArtStyleGallery.displayName = 'ArtStyleGallery';

// Showcase Section
const showcaseFeatures = [
  {
    title: "Facial Feature Retention",
    desc: "Your unique identity and expression remain unmistakable.",
    icon: User
  },
  {
    title: "Artistic Coherence",
    desc: "Lighting, texture, color, and style are harmonized for realism.",
    icon: Palette
  },
  {
    title: "High-Fidelity Output",
    desc: "Crisp, detailed 4K renders suitable for profiles, branding, or print.",
    icon: Zap
  }
];

const Showcase = memo(() => {
  const [sliderPosition, setSliderPosition] = useState(50);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  return (
    <section className="py-24 lg:py-40 bg-black relative overflow-hidden bg-gradient-to-b from-indigo-950/5 via-black to-black">
      <div className="absolute inset-0 bg-gradient-to-b from-indigo-950/5 via-transparent to-transparent pointer-events-none" />
      
      <div className="px-4 md:px-6 lg:px-8 relative z-10">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.3fr] gap-8 lg:gap-24 2xl:gap-32 items-center">
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            >
              <h2 className="text-5xl md:text-6xl lg:text-7xl font-serif font-bold text-white mb-8 lg:mb-10 leading-tight">
                See the <br />
                Difference
          </h2>
              <p className="text-lg lg:text-xl text-gray-400 mb-12 lg:mb-16 leading-relaxed font-light max-w-xl">
                Our AI reconstructs your portrait with precision + artistry, blending your real features with the visual language of each style.
              </p>
              
              <div className="space-y-5 lg:space-y-6">
                {showcaseFeatures.map((feature, i) => {
                  const Icon = feature.icon;
              return (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.08, duration: 0.3, ease: "easeOut" }}
                      onHoverStart={() => setHoveredIndex(i)}
                      onHoverEnd={() => setHoveredIndex(null)}
                      className="group flex gap-5 lg:gap-6 p-5 lg:p-6 rounded-2xl border border-white/5 hover:border-white/20 bg-gradient-to-r from-white/[0.01] to-white/[0.02] hover:from-white/[0.05] hover:to-white/[0.02] transition-all duration-300 cursor-pointer"
                    >
                      <div className="w-12 h-12 lg:w-14 lg:h-14 rounded-full bg-gradient-to-br from-indigo-500/30 to-cyan-500/20 border border-indigo-400/30 flex items-center justify-center shrink-0 font-mono text-base lg:text-lg font-bold text-indigo-300 group-hover:from-indigo-500/50 group-hover:to-cyan-500/30 transition-all duration-300">
                        {String(i + 1).padStart(2, '0')}
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-center gap-2 lg:gap-3 mb-2">
                          <Icon className="w-5 h-5 lg:w-6 lg:h-6 text-indigo-400 group-hover:text-indigo-300 transition-colors shrink-0" />
                          <h4 className="text-white font-bold text-lg lg:text-xl group-hover:text-indigo-100 transition-colors">{feature.title}</h4>
                      </div>
                        <p className="text-gray-500 text-base lg:text-lg leading-relaxed group-hover:text-gray-400 transition-colors">{feature.desc}</p>
              </div>
              
                      <motion.div
                        animate={{ opacity: hoveredIndex === i ? 1 : 0, x: hoveredIndex === i ? 0 : -10 }}
                        className="flex items-center justify-center shrink-0"
                      >
                        <ArrowRightLeft className="w-5 h-5 text-indigo-400" />
                      </motion.div>
                    </motion.div>
              );
            })}
          </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 40, scale: 0.95 }}
              whileInView={{ opacity: 1, x: 0, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="relative"
            >
              <div className="relative h-[500px] md:h-[650px] lg:h-[700px] 2xl:h-[800px] rounded-3xl lg:rounded-4xl overflow-hidden border border-white/10 select-none group shadow-[0_20px_60px_rgba(0,0,0,0.5)] hover:shadow-[0_30px_80px_rgba(99,102,241,0.1)] transition-all duration-500">
                {/* Background Image (Original) - Grayscale - Using local placeholder */}
                <div
                  className="absolute inset-0 w-full h-full bg-gradient-to-br from-gray-800 to-gray-900 grayscale hover:grayscale-0 transition-all duration-700"
                />
                
                {/* Foreground Image (Processed) - Clip Path - Lazy loaded */}
                <div 
                  className="absolute inset-0 w-full h-full overflow-hidden"
                  style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
                >
                  <LazyArtImage
                    src={cyberpunkImg}
                    alt="Processed"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                </div>

                <motion.div
                  className="absolute top-0 bottom-0 w-0.5 bg-gradient-to-b from-cyan-400 via-indigo-400 to-purple-400 cursor-ew-resize z-20 shadow-[0_0_30px_rgba(99,102,241,0.5)]"
                  style={{ left: `${sliderPosition}%` }}
                  animate={{ boxShadow: [`0_0_30px_rgba(99,102,241,0.3)`, `0_0_40px_rgba(99,102,241,0.6)`, `0_0_30px_rgba(99,102,241,0.3)`] }}
                  transition={{ duration: 1, repeat: Infinity }}
                />

                <div 
                  className="absolute top-0 bottom-0 cursor-ew-resize z-20"
                  style={{ left: `${sliderPosition}%`, transform: 'translateX(-50%)' }}
                >
                  <motion.div
                    animate={{
                      scale: [1, 1.15, 1],
                      boxShadow: ['0_0_20px_rgba(0,0,0,0.3)', '0_0_40px_rgba(99,102,241,0.5)', '0_0_20px_rgba(0,0,0,0.3)']
                    }}
                    transition={{ duration: 1, repeat: Infinity }}
                    className="absolute top-1/2 -translate-y-1/2 w-14 h-14 bg-white rounded-full shadow-[0_0_30px_rgba(0,0,0,0.5)] flex items-center justify-center backdrop-blur-sm"
                  >
                    <motion.div animate={{ x: [0, 2, 0] }} transition={{ duration: 0.8, repeat: Infinity }}>
                      <ArrowRightLeft className="w-5 h-5 text-black" />
                    </motion.div>
                  </motion.div>
                </div>

                <input
                  type="range"
                  min="0"
                  max="100"
                  value={sliderPosition}
                  onChange={(e) => setSliderPosition(Number(e.target.value))}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-30"
                />
                
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.3 }}
                  className="absolute top-6 left-6 px-4 py-2 bg-black/70 backdrop-blur-md border border-white/20 text-xs text-white font-semibold uppercase tracking-widest rounded-full"
                >
                  Original
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25, duration: 0.3 }}
                  className="absolute top-6 right-6 px-4 py-2 bg-gradient-to-r from-indigo-600/80 to-cyan-600/60 backdrop-blur-md border border-indigo-400/30 text-xs text-white font-semibold uppercase tracking-widest rounded-full shadow-[0_0_20px_rgba(99,102,241,0.3)]"
                >
                  Cyberpunk
                </motion.div>

                <motion.div
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  transition={{ delay: 0.3, duration: 0.3 }}
                  className="absolute bottom-6 left-1/2 -translate-x-1/2 px-4 py-2 bg-white/5 backdrop-blur-sm border border-white/10 text-xs text-gray-300 rounded-full"
                >
                  Drag to compare
                </motion.div>
              </div>
          </motion.div>
            </div>
        </div>
      </div>
    </section>
  );
});

Showcase.displayName = 'Showcase';

// Features Section
const features = [
  {
    icon: Sparkles,
    title: "High-Definition Outputs",
    description: "Ultra-sharp 4K avatars ready for any platform or layout."
  },
  {
    icon: Repeat2,
    title: "Multiple Variations Per Style",
    description: "Explore creative alternatives until you find the perfect look."
  },
  {
    icon: Palette,
    title: "Curated Art Direction",
    description: "Every style is professionally designed for consistency and visual polish."
  },
  {
    icon: Zap,
    title: "Quick Turnaround",
    description: "Your avatar appears in seconds—no waiting, no complexity."
  },
  {
    icon: Shield,
    title: "Privacy & Safety",
    description: "Your photos are processed securely and never stored."
  },
  {
    icon: Users,
    title: "Perfect for Everything",
    description: "Social media, personal branding, gaming, content creation, and more."
  }
];

const Features = memo(({ onStart }: { onStart: () => void }) => {
  return (
    <section id="features" className="py-32 lg:py-48 bg-black relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <motion.div 
          animate={{ 
            opacity: [0.1, 0.25, 0.1],
            x: [0, 30, 0]
          }}
          transition={{ duration: 4, repeat: Infinity }}
          className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-gradient-to-b from-purple-500/20 to-transparent rounded-full blur-[50px]"
        />
        <motion.div 
          animate={{ 
            opacity: [0.1, 0.2, 0.1],
            x: [0, -30, 0]
          }}
          transition={{ duration: 5, repeat: Infinity }}
          className="absolute bottom-1/4 right-0 w-[500px] h-[500px] bg-gradient-to-t from-cyan-600/15 to-transparent rounded-full blur-[50px]"
        />
        </div>
      
      <div className="absolute inset-0 bg-gradient-to-b from-indigo-950/5 via-transparent to-transparent pointer-events-none" />
      
      <div className="container px-4 md:px-6 lg:px-8 max-w-[1600px] mx-auto relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-20 lg:mb-32">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          >
            <h2 className="text-5xl md:text-6xl lg:text-7xl font-serif font-bold text-white mb-6 lg:mb-8">
              Crafted for Expression
          </h2>
            <p className="text-xl lg:text-2xl text-gray-400 leading-relaxed font-light">
              Designed to elevate your digital presence—beautifully and effortlessly.
          </p>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-10">
          {features.map((feature, index) => {
          const Icon = feature.icon;
          return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 50, rotateX: 20, scale: 0.9 }}
                whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ 
                  delay: index * 0.05, 
                  duration: 0.4,
                  type: "spring",
                  bounce: 0.3
                }}
                whileHover={{ 
                  y: -16,
                  scale: 1.05,
                  boxShadow: "0 30px 80px rgba(121, 40, 202, 0.2)",
                  transition: { duration: 0.2 }
                }}
                whileTap={{ scale: 0.95 }}
                className="group relative p-8 lg:p-12 rounded-3xl border border-white/10 bg-gradient-to-br from-white/[0.05] to-white/[0.01] hover:border-purple-500/50 transition-all duration-300 backdrop-blur-md overflow-hidden shadow-xl"
              >
                <motion.div 
                  className="absolute inset-0 bg-gradient-to-br from-purple-500/10 via-transparent to-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" 
                  animate={{ backgroundPosition: ["0% 0%", "100% 100%"] }}
                  transition={{ duration: 5, repeat: Infinity }}
                />
              
              <div className="relative z-10">
                  <motion.div 
                    className="w-14 h-14 lg:w-16 lg:h-16 rounded-2xl bg-gradient-to-br from-purple-500/20 to-purple-500/5 border border-purple-500/30 flex items-center justify-center mb-6 lg:mb-8 group-hover:from-purple-500/40 group-hover:to-purple-500/10 transition-all duration-300 shadow-lg"
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity, delay: index * 0.1 }}
                  >
                    <motion.div
                      whileHover={{ scale: 1.2, rotate: 10 }}
                      transition={{ type: "spring", stiffness: 300 }}
                    >
                      <Icon className="w-6 h-6 lg:w-8 lg:h-8 text-purple-400 group-hover:text-purple-300 transition-colors" />
                    </motion.div>
                  </motion.div>
                  
                  <h3 className="text-lg lg:text-2xl font-bold text-white mb-3 lg:mb-4 font-sans">
                  {feature.title}
                </h3>
                  <p className="text-sm lg:text-base text-gray-300 leading-relaxed lg:leading-relaxed font-light">
                  {feature.description}
                </p>
              </div>
              
                <motion.div 
                  className="absolute inset-0 opacity-0 group-hover:opacity-40 transition-opacity bg-gradient-to-r from-transparent via-white/40 to-transparent -skew-x-12"
                  animate={{ x: [-100, 500] }}
                  transition={{ duration: 1, repeat: Infinity, repeatDelay: 2 }}
                />
              </motion.div>
          );
        })}
        </div>

        {/* CTA after features */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="text-center mt-20"
        >
          <p className="text-gray-400 text-lg mb-6 font-light">Ready to experience these features yourself?</p>
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.98 }}
            className="inline-block"
          >
            <Button
              variant="magical"
              size="lg"
              onClick={onStart}
              icon={<Sparkles className="w-5 h-5" />}
              className="h-14 px-10 text-base bg-gradient-to-r from-purple-500 to-cyan-500 text-white rounded-full font-bold shadow-[0_10px_40px_rgba(168,85,247,0.4)] hover:shadow-[0_15px_60px_rgba(168,85,247,0.6)] transition-all duration-300"
            >
              Get Started Free
            </Button>
          </motion.div>
        </motion.div>
        </div>
      </section>
  );
});

Features.displayName = 'Features';

// Social Wall
const avatars = [
  { id: 1, src: cyberpunkImg, name: "Alex", style: "Cyberpunk" },
  { id: 2, src: oilImg, name: "Jordan", style: "Renaissance" },
  { id: 3, src: animeImg, name: "Casey", style: "Anime" },
  { id: 4, src: pixarImg, name: "Morgan", style: "3D Character" },
  { id: 5, src: cyberpunkImg, name: "Sam", style: "Cyberpunk" },
  { id: 6, src: animeImg, name: "Taylor", style: "Anime" },
  { id: 7, src: oilImg, name: "Quinn", style: "Renaissance" },
  { id: 8, src: pixarImg, name: "Riley", style: "3D Character" },
  { id: 9, src: animeImg, name: "Parker", style: "Anime" },
];

const SocialWall = memo(() => {
  return (
    <section id="examples" className="py-32 lg:py-48 bg-gradient-to-b from-black via-black to-indigo-950/10 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <motion.div 
          animate={{ opacity: [0.1, 0.3, 0.1] }}
          transition={{ duration: 2.5, repeat: Infinity }}
          className="absolute top-0 right-1/4 w-[400px] h-[400px] bg-purple-500/10 rounded-full blur-[50px]"
        />
      </div>
      
      <div className="container px-4 md:px-6 lg:px-8 max-w-[1600px] mx-auto relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-20 lg:mb-32">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          >
            <h2 className="text-5xl md:text-6xl lg:text-7xl font-serif font-bold text-white mb-6 lg:mb-8">
              Created By People Like You
            </h2>
            <p className="text-lg lg:text-xl text-gray-400">
              Thousands have already reinvented their digital identity. <br />
              Here are a few of the latest transformations:
            </p>
          </motion.div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4 lg:gap-6">
          {avatars.map((avatar, index) => (
            <motion.div
              key={`${avatar.id}-${index}`}
              initial={{ opacity: 0, scale: 0.5, rotateX: 45, y: 40 }}
              whileInView={{ opacity: 1, scale: 1, rotateX: 0, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ 
                delay: (index % 6) * 0.03, 
                duration: 0.4,
                type: "spring",
                bounce: 0.3
              }}
              whileHover={{ 
                y: -16, 
                scale: 1.12,
                rotateZ: 2,
                boxShadow: "0 20px 60px rgba(121, 40, 202, 0.3)",
                transition: { duration: 0.2 } 
              }}
              className="group relative aspect-square rounded-3xl overflow-hidden cursor-pointer shadow-lg"
            >
              {/* Avatar Image - Lazy loaded */}
              <LazyArtImage
                src={avatar.src}
                alt={avatar.name}
                className="w-full h-full object-cover"
                rootMargin="50px"
              />

              <motion.div 
                className="absolute inset-0 border-2 border-white/0 rounded-3xl group-hover:border-purple-500/50 transition-all duration-500 shadow-[inset_0_0_20px_rgba(121,40,202,0)]"
                animate={{ boxShadow: "inset 0 0 20px rgba(121,40,202,0)" }}
                whileHover={{ boxShadow: "inset 0 0 30px rgba(121,40,202,0.3)" }}
              />
              
              <motion.div 
                className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-end justify-end p-4 rounded-3xl"
                animate={{ backdropFilter: "blur(0px)" }}
                whileHover={{ backdropFilter: "blur(4px)" }}
              >
                <div className="text-right">
                  <motion.p className="text-sm font-bold text-white mb-1">{avatar.name}</motion.p>
                  <motion.p className="text-xs text-gray-300 font-light">{avatar.style}</motion.p>
              </div>
              </motion.div>

              <motion.div 
                className="absolute inset-0 opacity-0 group-hover:opacity-40 transition-opacity bg-gradient-to-br from-white/30 via-transparent to-transparent pointer-events-none" 
              />
            </motion.div>
          ))}
        </div>
          </div>
      </section>
  );
});

SocialWall.displayName = 'SocialWall';

// Final CTA
const FinalCTA = memo(({ onStart }: { onStart: () => void }) => {
  return (
    <section className="py-32 lg:py-48 bg-black relative overflow-hidden flex items-center justify-center">
      <div className="absolute inset-0 bg-gradient-to-t from-purple-500/20 via-black to-black" />
      
      <motion.div
        animate={{
          scale: [1, 1.3, 1],
          opacity: [0.2, 0.5, 0.2],
          y: [0, 50, 0]
        }}
        transition={{ duration: 4, repeat: Infinity }}
        className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-gradient-to-r from-purple-500/30 to-purple-600/20 rounded-full blur-[60px] pointer-events-none"
      />
      <motion.div
        animate={{
          scale: [1.3, 1, 1.3],
          opacity: [0.2, 0.4, 0.2],
          y: [50, 0, 50]
        }}
        transition={{ duration: 5, repeat: Infinity }}
        className="absolute bottom-1/4 right-1/4 w-[600px] h-[600px] bg-gradient-to-l from-cyan-600/20 to-blue-900/30 rounded-full blur-[70px] pointer-events-none"
      />

      <div className="container px-4 md:px-6 relative z-10 text-center max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 60, scale: 0.9 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, type: "spring", bounce: 0.3 }}
        >
          <motion.div 
            className="mb-8 inline-block"
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            <span className="inline-block px-4 py-2 rounded-full bg-purple-500/10 border border-purple-500/30 text-sm font-bold text-purple-400 uppercase tracking-widest">
              Final Step
              </span>
          </motion.div>
          
          <h2 className="text-5xl md:text-7xl lg:text-8xl font-bold text-white mb-8 tracking-tighter leading-[1.05]">
            Transform Your Photo Into <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-fuchsia-400 to-cyan-400">Stunning Art</span>
          </h2>
          <p className="text-lg md:text-xl text-gray-400 mb-12 max-w-2xl mx-auto font-light leading-relaxed">
            Upload your photo and watch it transform into professional-quality avatars in multiple artistic styles. <span className="text-white font-medium">No signup. No credit card. Completely free.</span>
          </p>
          
          <div className="flex flex-col items-center gap-6">
            {/* Enhanced button with glow and pulse */}
            <motion.div
              className="relative"
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
            >
              {/* Animated glow ring */}
              <motion.div
                animate={{
                  scale: [1, 1.3, 1],
                  opacity: [0.4, 0, 0.4],
                }}
                transition={{ duration: 2.5, repeat: Infinity }}
                className="absolute inset-0 rounded-full bg-gradient-to-r from-purple-400 to-cyan-400 blur-2xl"
              />
              
              <motion.div
                whileHover={{ scale: 1.08, boxShadow: "0 25px 80px rgba(255, 255, 255, 0.5)" }}
                whileTap={{ scale: 0.96 }}
                className="relative"
              >
                <Button 
                  variant="magical" 
                  size="lg"
                  onClick={onStart}
                  icon={<Sparkles className="w-7 h-7 text-white" />}
                  className="h-20 px-16 text-2xl bg-gradient-to-r from-purple-500 via-fuchsia-500 to-cyan-500 text-white hover:from-purple-600 hover:via-fuchsia-600 hover:to-cyan-600 rounded-full font-black shadow-[0_15px_50px_rgba(168,85,247,0.5)] hover:shadow-[0_20px_70px_rgba(168,85,247,0.8)] transition-all duration-300 border-4 border-white/30 hover:border-white/50 relative overflow-hidden group"
                >
                  <span className="relative z-10 flex items-center gap-3 text-white">
                    Create Your Avatar Now
                  </span>
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-white/30 via-white/20 to-white/30"
                    animate={{ x: [-400, 400] }}
                    transition={{ duration: 2, repeat: Infinity, repeatDelay: 0.3 }}
                  />
                </Button>
              </motion.div>
            </motion.div>
            
            <div className="flex flex-wrap items-center justify-center gap-6 md:gap-8 text-sm md:text-base text-white/80 font-semibold">
              <motion.div 
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10"
                whileHover={{ scale: 1.05, backgroundColor: "rgba(255,255,255,0.1)" }}
              >
                <motion.div 
                  className="w-3 h-3 rounded-full bg-green-400 shadow-[0_0_10px_rgba(74,222,128,0.5)]"
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
                <span>100% Free</span>
              </motion.div>
              <motion.div 
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10"
                whileHover={{ scale: 1.05, backgroundColor: "rgba(255,255,255,0.1)" }}
              >
                <motion.div 
                  className="w-3 h-3 rounded-full bg-green-400 shadow-[0_0_10px_rgba(74,222,128,0.5)]"
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 2, repeat: Infinity, delay: 0.3 }}
                />
                <span>Takes 60 Seconds</span>
              </motion.div>
              <motion.div 
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10"
                whileHover={{ scale: 1.05, backgroundColor: "rgba(255,255,255,0.1)" }}
              >
                <motion.div 
                  className="w-3 h-3 rounded-full bg-green-400 shadow-[0_0_10px_rgba(74,222,128,0.5)]"
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 2, repeat: Infinity, delay: 0.6 }}
                />
                <span>No Signup Needed</span>
              </motion.div>
            </div>
          </div>
        </motion.div>
              </div>
    </section>
  );
});

FinalCTA.displayName = 'FinalCTA';

// Section Skeleton for lazy loading
const SectionSkeleton = () => (
  <div className="py-24 lg:py-40 bg-black">
    <div className="container px-4 md:px-6 lg:px-8 max-w-[1600px] mx-auto">
      <div className="animate-pulse">
        <div className="h-8 bg-gray-800 rounded w-3/4 mx-auto mb-4"></div>
        <div className="h-4 bg-gray-800 rounded w-1/2 mx-auto mb-12"></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="aspect-[3/4] bg-gray-800 rounded-3xl"></div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

// Lazy load sections for code splitting
const LazyArtStyleGallery = lazy(() => Promise.resolve({ default: ArtStyleGallery }));
const LazyShowcase = lazy(() => Promise.resolve({ default: Showcase }));
const LazyFeatures = lazy(() => Promise.resolve({ default: Features }));
const LazySocialWall = lazy(() => Promise.resolve({ default: SocialWall }));
const LazyFinalCTA = lazy(() => Promise.resolve({ default: FinalCTA }));

// Main LandingStep Component - Optimized with code splitting and shared scroll
export const LandingStep: React.FC<LandingStepProps> = ({ onStart }) => {
  // Consolidate scroll listeners - single useScroll at top level
  const { scrollY, scrollYProgress } = useScroll();
  
  // Shared scroll transforms
  const scrollValues = useMemo(() => ({
    y: useTransform(scrollY, [0, 1000], [0, 400]),
    opacity: useTransform(scrollY, [0, 500], [1, 0]),
    scale: useTransform(scrollY, [0, 1000], [1, 1.2]),
  }), [scrollY]);

  return (
    <div className="min-h-screen bg-black text-white relative selection:bg-purple-500/30 selection:text-white">
      <AmbientBackground />
      <NavigationHeader onStart={onStart} />
      
      <main className="relative z-20">
        <HeroSection onStart={onStart} scrollValues={scrollValues} />
        
        <div className="relative z-20 bg-black/50 backdrop-blur-3xl">
          <SectionDivider direction="down" />
          
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, margin: "-100px" }}
            className="py-20"
          >
            <Suspense fallback={<SectionSkeleton />}>
              <LazyArtStyleGallery />
            </Suspense>
          </motion.div>

          <SectionDivider direction="up" />
          
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, margin: "-100px" }}
            className="py-20"
          >
            <Suspense fallback={<SectionSkeleton />}>
              <LazyShowcase />
            </Suspense>
          </motion.div>

          <SectionDivider direction="down" />
          
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, margin: "-100px" }}
            className="py-20"
          >
            <Suspense fallback={<SectionSkeleton />}>
              <LazyFeatures onStart={onStart} />
            </Suspense>
          </motion.div>

          <SectionDivider direction="up" />
          
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, margin: "-100px" }}
            className="py-20"
          >
            <Suspense fallback={<SectionSkeleton />}>
              <LazySocialWall />
            </Suspense>
          </motion.div>

          <SectionDivider direction="down" />
          
          <Suspense fallback={<SectionSkeleton />}>
            <LazyFinalCTA onStart={onStart} />
          </Suspense>
        </div>
      </main>
    </div>
  );
};
