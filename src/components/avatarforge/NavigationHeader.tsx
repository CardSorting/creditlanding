import React, { useState, useEffect } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Button } from './Button';
import { ArrowRight, Menu, X, Home, ImageIcon, ShoppingBag } from 'lucide-react';

interface NavigationHeaderProps {
  onStart: () => void;
}

interface NavItem {
  name: string;
  href: string;
  type: 'scroll' | 'route';
  icon?: React.ComponentType<{ className?: string }>;
}

export function NavigationHeader({ onStart }: NavigationHeaderProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { scrollY } = useScroll();
  const headerOpacity = useTransform(scrollY, [0, 100], [0.8, 1]);
  const headerBlur = useTransform(scrollY, [0, 100], [8, 20]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navItems: NavItem[] = [
    { name: "CardLuxe", href: "/home", type: 'route', icon: Home },
    { name: "Gallery", href: "/gallery", type: 'route', icon: ImageIcon },
    { name: "Marketplace", href: "/marketplace", type: 'route', icon: ShoppingBag },
  ];

  const scrollToSection = (href: string) => {
    const element = document.querySelector(href);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setIsMobileMenuOpen(false);
    }
  };

  const handleNavClick = (item: NavItem, e: React.MouseEvent) => {
    if (item.type === 'scroll') {
      e.preventDefault();
      scrollToSection(item.href);
    } else {
      setIsMobileMenuOpen(false);
    }
  };

  return (
    <>
      <motion.header
        style={{ 
          opacity: headerOpacity,
          backdropFilter: `blur(${headerBlur}px)`,
        }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled 
            ? 'bg-black/70 border-b border-white/10 shadow-[0_4px_30px_rgba(0,0,0,0.3)]' 
            : 'bg-black/40 border-b border-white/5'
        }`}
      >
        <div className="container mx-auto px-4 md:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 md:h-20">
            {/* Desktop Logo */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
              className="hidden md:flex items-center gap-2 group cursor-pointer"
            >
              <div className="w-9 h-9 bg-gradient-to-br from-[#5ad1f5] via-[#66d9f0] to-[#7ce7c6] rounded-xl shadow-lg shadow-primary-500/30 flex items-center justify-center text-[#030510] font-black text-xl shrink-0 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                <span className="relative z-10 text-[#030510]">G</span>
              </div>
              <h1 className="text-xl font-bold tracking-tight">
                <span className="bg-gradient-to-r from-[#5ad1f5] to-[#7ce7c6] bg-clip-text text-transparent">GALX</span>
              </h1>
            </motion.div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-6 md:ml-12 lg:ml-16">
              {navItems.map((item, index) => {
                const Icon = item.icon;
                const content = (
                  <>
                    {Icon && <Icon className="w-4 h-4 mr-1.5" />}
                    {item.name}
                    <motion.span
                      className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-purple-500 to-cyan-500 group-hover:w-full transition-all duration-300"
                    />
                  </>
                );
                
                return item.type === 'route' ? (
                  <motion.div
                    key={item.name}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.1 }}
                  >
                    <Link
                      to={item.href}
                      className="relative flex items-center text-sm font-medium text-white/70 hover:text-white transition-colors duration-200 group"
                    >
                      {content}
                    </Link>
                  </motion.div>
                ) : (
                  <motion.a
                    key={item.name}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.1 }}
                    onClick={(e) => handleNavClick(item, e)}
                    href={item.href}
                    className="relative flex items-center text-sm font-medium text-white/70 hover:text-white transition-colors duration-200 group cursor-pointer"
                  >
                    {content}
                  </motion.a>
                );
              })}
            </nav>

            {/* Desktop CTA */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
              className="hidden md:block md:ml-auto"
            >
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button
                  variant="magical"
                  size="sm"
                  onClick={onStart}
                  icon={<ArrowRight className="w-4 h-4" />}
                  className="h-10 px-6 text-sm bg-gradient-to-r from-purple-500 to-cyan-500 text-white hover:from-purple-600 hover:to-cyan-600 rounded-full font-semibold shadow-[0_0_20px_rgba(168,85,247,0.3)] hover:shadow-[0_0_30px_rgba(168,85,247,0.5)] transition-all duration-300"
                >
                  Get Started
                </Button>
              </motion.div>
            </motion.div>

            {/* Mobile Logo */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
              className="md:hidden flex items-center gap-2"
            >
              <div className="w-8 h-8 bg-gradient-to-br from-[#5ad1f5] via-[#66d9f0] to-[#7ce7c6] rounded-lg shadow-lg shadow-primary-500/30 flex items-center justify-center text-[#030510] font-black text-lg">
                <span className="relative z-10 text-[#030510]">G</span>
              </div>
              <h1 className="text-lg font-bold tracking-tight">
                <span className="bg-gradient-to-r from-[#5ad1f5] to-[#7ce7c6] bg-clip-text text-transparent">GALX</span>
              </h1>
            </motion.div>

            {/* Mobile Menu Button */}
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden w-10 h-10 flex items-center justify-center rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
            >
              {isMobileMenuOpen ? (
                <X className="w-5 h-5 text-white" />
              ) : (
                <Menu className="w-5 h-5 text-white" />
              )}
            </motion.button>
          </div>
        </div>
      </motion.header>

      {/* Mobile Menu */}
      <motion.div
        initial={{ opacity: 0, height: 0 }}
        animate={{
          opacity: isMobileMenuOpen ? 1 : 0,
          height: isMobileMenuOpen ? 'auto' : 0,
        }}
        transition={{ duration: 0.3 }}
        className="fixed top-16 left-0 right-0 z-40 md:hidden overflow-hidden bg-black/95 backdrop-blur-2xl border-b border-white/10"
      >
        <nav className="container mx-auto px-4 py-6 flex flex-col gap-4">
          {navItems.map((item, index) => {
            const Icon = item.icon;
            const content = (
              <span className="flex items-center">
                {Icon && <Icon className="w-4 h-4 mr-2" />}
                {item.name}
              </span>
            );
            
            return item.type === 'route' ? (
              <motion.div
                key={item.name}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
              >
                <Link
                  to={item.href}
                  className="text-base font-medium text-white/70 hover:text-white transition-colors py-2 border-b border-white/5 hover:border-white/20 block"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {content}
                </Link>
              </motion.div>
            ) : (
              <motion.a
                key={item.name}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                onClick={(e) => handleNavClick(item, e)}
                href={item.href}
                className="text-base font-medium text-white/70 hover:text-white transition-colors py-2 border-b border-white/5 hover:border-white/20 cursor-pointer"
              >
                {content}
              </motion.a>
            );
          })}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.3 }}
            className="pt-2"
          >
            <Button
              variant="magical"
              size="sm"
              onClick={() => {
                setIsMobileMenuOpen(false);
                onStart();
              }}
              icon={<ArrowRight className="w-4 h-4" />}
              className="w-full h-12 text-sm bg-gradient-to-r from-purple-500 to-cyan-500 text-white rounded-full font-semibold shadow-[0_0_20px_rgba(168,85,247,0.3)]"
            >
              Get Started
            </Button>
          </motion.div>
        </nav>
      </motion.div>
    </>
  );
}

