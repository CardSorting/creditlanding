import React, { useEffect, useState } from 'react';
import { Button } from './Button';
import { ArrowRight, Upload, Palette, Sparkles, Shield, Zap, MousePointerClick, Download, Layers, Star, Wand2 } from 'lucide-react';
import { ART_STYLES } from '../constants';

interface LandingStepProps {
  onStart: () => void;
}

const Icons: Record<string, React.FC<any>> = {
  Zap, Palette, Grid: Layers, Sparkles, Brush: Palette, Box: Layers, PenTool: Palette, Star: Sparkles
};

export const LandingStep: React.FC<LandingStepProps> = ({ onStart }) => {
  const [activeWordIndex, setActiveWordIndex] = useState(0);
  const [isCardHovered, setIsCardHovered] = useState(false);
  const words = ["Essence", "Mythos", "Aura", "Echo"];
  const marqueeStyles = [...ART_STYLES, ...ART_STYLES]; // Double for seamless scroll

  // Word cycling effect
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveWordIndex((prev) => (prev + 1) % words.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [words.length]);

  return (
    <div className="w-full flex flex-col relative overflow-hidden">
       {/* Hero Section */}
       <section className="relative min-h-[90vh] flex items-center justify-center overflow-visible">
          {/* Abstract background blobs */}
          <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] bg-primary-400/20 rounded-full blur-[120px] animate-blob mix-blend-multiply"></div>
          <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-purple-400/20 rounded-full blur-[120px] animate-blob animation-delay-2000 mix-blend-multiply"></div>

          <div className="max-w-7xl mx-auto px-6 w-full grid lg:grid-cols-2 gap-12 lg:gap-20 items-center relative z-10">
            
            {/* Left: Copy */}
            <div className="text-left space-y-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/80 border border-primary-100 shadow-sm backdrop-blur-md animate-fade-in-up opacity-0">
                 <Sparkles className="w-4 h-4 text-primary-500 animate-pulse" />
                 <span className="text-xs font-bold text-gray-800 tracking-wide uppercase">Gemini 2.5 Neural Core</span>
              </div>

              <h1 className="text-6xl sm:text-7xl lg:text-8xl font-black text-gray-900 tracking-tight leading-[0.95] animate-fade-in-up opacity-0 animation-delay-100">
                Manifest your <br />
                <span className="relative inline-block min-w-[300px] text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-purple-600">
                   {words.map((word, idx) => (
                     <span 
                        key={idx} 
                        className={`absolute left-0 top-0 transition-all duration-700 ease-in-out transform
                          ${idx === activeWordIndex ? 'opacity-100 translate-y-0 blur-0' : 'opacity-0 translate-y-8 blur-sm'}
                        `}
                     >
                       {word}.
                     </span>
                   ))}
                   <span className="opacity-0">Placeholder</span>
                </span>
              </h1>

              <p className="text-xl text-gray-600 max-w-lg leading-relaxed animate-fade-in-up opacity-0 animation-delay-200">
                The lens captures reality. We capture potential. Fuse biometric precision with artistic chaos to generate avatars that don't just look like you—they feel like you.
              </p>

              <div className="flex flex-wrap gap-4 pt-4 animate-fade-in-up opacity-0 animation-delay-300">
                 <Button size="lg" onClick={onStart} className="rounded-full text-lg px-10 py-6 shadow-primary-500/30 hover:shadow-primary-500/50">
                   Begin Creation <ArrowRight className="w-5 h-5 ml-2" />
                 </Button>
                 <Button variant="secondary" size="lg" className="rounded-full text-lg px-10 py-6 bg-white/50 backdrop-blur-md border-gray-200" onClick={() => document.getElementById('styles')?.scrollIntoView({ behavior: 'smooth' })}>
                   Explore Styles
                 </Button>
              </div>
            </div>

            {/* Right: 3D Visual */}
            <div className="relative h-[500px] perspective-1000 hidden lg:flex items-center justify-center animate-fade-in-up opacity-0 animation-delay-500">
               <div 
                 className="relative w-72 h-96 preserve-3d group cursor-pointer"
                 onMouseEnter={() => setIsCardHovered(true)}
                 onMouseLeave={() => setIsCardHovered(false)}
               >
                  {/* The Cards Fan */}
                  {[0, 1, 2].map((i) => {
                      const styles = [ART_STYLES[0], ART_STYLES[3], ART_STYLES[5]];
                      const style = styles[i];
                      const Icon = Icons[style.iconName] || Star;
                      
                      const transformStyle = isCardHovered 
                        ? `rotateY(0deg) rotateX(0deg) translateZ(0px) translateX(${i * 140 - 140}px) rotateZ(${(i - 1) * 10}deg)`
                        : `rotateY(-20deg) rotateX(10deg) translateZ(${i * -40}px) translateX(${i * 20}px) translateY(${i * -20}px)`;

                      return (
                        <div 
                          key={i}
                          className={`absolute inset-0 rounded-[2rem] bg-white shadow-2xl border border-gray-100 p-6 flex flex-col justify-between transition-all duration-700 ease-out
                            ${i === 0 ? 'z-30' : i === 1 ? 'z-20' : 'z-10'}
                          `}
                          style={{
                            transform: transformStyle
                          }}
                        >
                           <div className={`w-16 h-16 rounded-2xl ${style.previewColor} bg-opacity-20 flex items-center justify-center text-gray-800`}>
                              <Icon className="w-8 h-8" />
                           </div>
                           <div>
                              <h3 className="text-2xl font-bold text-gray-900">{style.name}</h3>
                              <p className="text-sm text-gray-500 mt-2">{style.description}</p>
                           </div>
                           <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/30 to-white/0 rounded-[2rem] pointer-events-none" />
                        </div>
                      );
                  })}
               </div>
               {/* Floor Shadow */}
               <div className="absolute -bottom-12 w-64 h-20 bg-black/10 blur-2xl rounded-[100%] transform rotate-x-60"></div>
            </div>
          </div>
       </section>

       {/* Skewed Marquee */}
       <section className="py-20 relative z-20 overflow-hidden -mt-20 pointer-events-none select-none">
          <div className="transform -rotate-3 origin-left scale-110 bg-white/40 backdrop-blur-md border-y border-white/40 py-8 shadow-lg">
             <div className="flex gap-12 w-max animate-marquee">
                {marqueeStyles.map((style, idx) => (
                   <div key={`${style.id}-${idx}`} className="flex items-center gap-4 opacity-60 grayscale hover:grayscale-0 transition-all duration-500">
                      <span className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-b from-gray-800 to-gray-400 uppercase tracking-tighter">
                        {style.name}
                      </span>
                      <Star className="w-6 h-6 text-primary-400 fill-current" />
                   </div>
                ))}
             </div>
          </div>
       </section>

       {/* How It Works */}
       <section className="py-32 relative z-10">
          <div className="max-w-7xl mx-auto px-6 text-center mb-20">
             <h2 className="text-4xl font-bold text-gray-900">Alchemy in Three Steps</h2>
             <p className="mt-4 text-gray-500">A frictionless path from reality to hyper-reality.</p>
          </div>
          
          <div className="max-w-5xl mx-auto px-6 grid md:grid-cols-3 gap-8">
             {[
                { icon: Upload, title: "Secure Portal", desc: "Drop your photo into the secure portal. Data is processed in-memory and vanishes after generation." },
                { icon: MousePointerClick, title: "Curated Aesthetics", desc: "Select from our library of fine-tuned visual languages, from Cyberpunk to Oil Painting." },
                { icon: Wand2, title: "Neural Synthesis", desc: "The Gemini 2.5 engine reconstructs your features into a new artistic existence." }
             ].map((step, idx) => (
               <div key={idx} className="group relative p-8 rounded-3xl bg-white border border-gray-100 shadow-xl shadow-gray-200/50 hover:-translate-y-2 transition-all duration-500">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-primary-50 to-transparent rounded-bl-[100px] opacity-50 group-hover:scale-110 transition-transform"></div>
                  
                  <div className="relative z-10 w-14 h-14 bg-gray-900 rounded-2xl flex items-center justify-center text-white mb-6 shadow-lg shadow-gray-900/30 group-hover:rotate-6 transition-transform duration-300">
                     <step.icon className="w-7 h-7" />
                  </div>
                  
                  <h3 className="text-xl font-bold text-gray-900 mb-3 relative z-10">{step.title}</h3>
                  <p className="text-gray-500 leading-relaxed relative z-10">{step.desc}</p>
               </div>
             ))}
          </div>
       </section>

       {/* Bento Grid Styles */}
       <section id="styles" className="py-32 bg-white/60 backdrop-blur-lg relative">
          <div className="max-w-7xl mx-auto px-6">
             <div className="flex justify-between items-end mb-12">
                <div>
                  <h2 className="text-5xl font-black text-gray-900 tracking-tight">Visual Languages</h2>
                  <p className="mt-4 text-xl text-gray-500 max-w-xl">Select the medium for your new identity.</p>
                </div>
                <Button onClick={onStart} className="hidden md:flex" icon={<ArrowRight className="w-4 h-4"/>}>View All</Button>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-4 grid-rows-2 gap-6 h-auto md:h-[600px]">
                {/* Featured Large Item */}
                <div 
                   onClick={onStart}
                   className="md:col-span-2 md:row-span-2 relative rounded-[2rem] overflow-hidden cursor-pointer group shadow-2xl shadow-purple-900/5"
                >
                   <div className="absolute inset-0 bg-gradient-to-br from-purple-600 to-blue-600 mix-blend-multiply opacity-90 transition-opacity group-hover:opacity-100"></div>
                   <div className="absolute inset-0 p-10 flex flex-col justify-between">
                      <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white border border-white/30">
                         <Sparkles className="w-8 h-8" />
                      </div>
                      <div>
                         <h3 className="text-4xl font-bold text-white mb-2">Cyberpunk</h3>
                         <p className="text-purple-100 text-lg">Neon-soaked aesthetic with high contrast and futuristic elements.</p>
                      </div>
                   </div>
                   {/* Hover Shine */}
                   <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out"></div>
                </div>

                {/* Smaller Grid Items */}
                {ART_STYLES.slice(1, 5).map((style, idx) => {
                   const Icon = Icons[style.iconName] || Star;
                   return (
                      <div 
                        key={style.id} 
                        onClick={onStart}
                        className="relative rounded-[2rem] bg-white border border-gray-100 p-6 flex flex-col justify-between cursor-pointer hover:border-primary-300 hover:shadow-xl transition-all duration-300 group overflow-hidden"
                      >
                         <div className={`absolute top-0 right-0 w-24 h-24 ${style.previewColor} opacity-10 rounded-bl-full group-hover:scale-150 transition-transform duration-500`}></div>
                         
                         <Icon className="w-8 h-8 text-gray-700 mb-4 relative z-10" />
                         
                         <div className="relative z-10">
                            <h4 className="font-bold text-lg text-gray-900 group-hover:text-primary-600 transition-colors">{style.name}</h4>
                            <p className="text-xs text-gray-500 mt-1 line-clamp-2">{style.description}</p>
                         </div>
                      </div>
                   )
                })}
             </div>
             
             <div className="mt-12 text-center md:hidden">
                <Button onClick={onStart} className="w-full">View All Styles</Button>
             </div>
          </div>
       </section>

       {/* CTA Footer */}
       <section className="py-24 text-center relative overflow-hidden">
           <div className="absolute inset-0 bg-gradient-to-b from-transparent to-primary-50/50 pointer-events-none"></div>
           <div className="max-w-3xl mx-auto px-6 relative z-10">
              <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-8 tracking-tight">Your reality is just the raw material.</h2>
              <Button size="lg" onClick={onStart} variant="magical" className="rounded-full px-12 py-6 text-lg shadow-2xl shadow-primary-500/40 hover:scale-105 transition-transform duration-300">
                 Begin Metamorphosis
              </Button>
              <p className="mt-6 text-xs text-gray-400 uppercase tracking-widest font-medium">Instant Processing • 4K Fidelity • Pure Magic</p>
           </div>
       </section>
    </div>
  );
};

