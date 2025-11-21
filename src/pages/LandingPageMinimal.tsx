import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { DesignerDemo } from "../components/landing/DesignerDemo";
import { AnimatedNumber } from "../components/landing/AnimatedNumber";
import { AnimatedNumberFormatted } from "../components/landing/AnimatedNumberFormatted";
import { IconX, IconCamera, IconChat } from "../components/icons";

export function LandingPageMinimal() {
  const [isLoading, setIsLoading] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const navigate = useNavigate();
  const { isAuth, user, signOut: handleSignOut } = useAuth();

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
      document.body.classList.add('loaded');
    }, 300);
    return () => clearTimeout(timer);
  }, []);

  // Scroll detection for navbar
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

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

  const handleGetStarted = () => {
    if (isAuth) {
      navigate('/designer');
    } else {
      navigate('/signup');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#030510]">
        <div className="text-accent text-xl">GALX</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#030510] text-[#f2f5ff] relative overflow-x-hidden">
      {/* AvatarForge-style Background Effects */}
      <div className="fixed inset-0 bg-slate-50 -z-20 opacity-0"></div>
      <div className="fixed inset-0 bg-aurora opacity-30 -z-10"></div>
      <div className="bg-grain"></div>
      {/* Enhanced Navbar */}
      <nav className={`fixed top-0 left-0 right-0 z-50 backdrop-blur-xl border-b transition-all duration-500 ${
        scrolled 
          ? 'bg-[#030510]/98 border-[rgba(255,255,255,0.18)] shadow-[0_8px_32px_rgba(0,0,0,0.4)]' 
          : 'bg-[#030510]/85 border-[rgba(255,255,255,0.12)]'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className={`flex items-center justify-between transition-all duration-300 ${
            scrolled ? 'h-16' : 'h-18'
          }`}>
            {/* Logo */}
            <Link 
              to="/" 
              className="flex items-center gap-2.5 group relative flex-shrink-0"
            >
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-[#5ad1f5] to-[#7ce7c6] rounded-xl blur-md opacity-0 group-hover:opacity-50 transition-opacity duration-500"></div>
                <div className={`relative rounded-xl bg-gradient-to-br from-[#5ad1f5] to-[#7ce7c6] flex items-center justify-center text-[#030510] font-bold group-hover:scale-110 transition-all duration-300 shadow-lg ${
                  scrolled ? 'w-8 h-8 text-sm' : 'w-9 h-9 text-base'
                }`}>
                  G
                </div>
              </div>
              <span className={`font-bold text-[#f2f5ff] group-hover:text-[#7ce7c6] transition-all duration-300 tracking-tight ${
                scrolled ? 'text-lg' : 'text-xl'
              }`}>
                GALX
              </span>
            </Link>

            {/* Center Navigation - Desktop Only */}
            <div className="hidden md:flex items-center gap-1.5 absolute left-1/2 transform -translate-x-1/2">
              <Link 
                to="/marketplace" 
                className="relative px-4 py-2 text-sm font-medium text-[#9fb3c9] hover:text-[#f2f5ff] transition-all duration-300 rounded-lg group whitespace-nowrap"
              >
                <span className="relative z-10">Marketplace</span>
                <div className="absolute inset-0 bg-[rgba(124,231,198,0.08)] rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </Link>
              <Link 
                to="/designer" 
                className="relative px-4 py-2 text-sm font-medium text-[#9fb3c9] hover:text-[#f2f5ff] transition-all duration-300 rounded-lg group whitespace-nowrap"
              >
                <span className="relative z-10">Designer</span>
                <div className="absolute inset-0 bg-[rgba(124,231,198,0.08)] rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </Link>
              {isAuth && (
                <Link 
                  to="/gallery" 
                  className="relative px-4 py-2 text-sm font-medium text-[#9fb3c9] hover:text-[#f2f5ff] transition-all duration-300 rounded-lg group whitespace-nowrap"
                >
                  <span className="relative z-10">Gallery</span>
                  <div className="absolute inset-0 bg-[rgba(124,231,198,0.08)] rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </Link>
              )}
            </div>

            {/* Right Side Actions */}
            <div className="flex items-center gap-2.5 sm:gap-3">
            {isAuth && user ? (
              <>
                {/* User Menu */}
                <div className="user-menu-container relative">
                  <button
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex items-center gap-2 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.12)] hover:bg-[rgba(255,255,255,0.1)] hover:border-[#7ce7c6]/40 transition-all duration-300 group shadow-sm hover:shadow-[0_0_20px_rgba(124,231,198,0.15)]"
                    aria-label="User menu"
                    aria-expanded={showUserMenu}
                  >
                    <div className="relative flex-shrink-0">
                      <div className="absolute inset-0 bg-gradient-to-br from-[#5ad1f5] to-[#7ce7c6] rounded-full blur-sm opacity-0 group-hover:opacity-50 transition-opacity duration-300"></div>
                      <div className={`relative rounded-full bg-gradient-to-br from-[#5ad1f5] to-[#7ce7c6] flex items-center justify-center text-[#030510] font-bold group-hover:scale-110 transition-transform duration-300 shadow-md ${
                        scrolled ? 'w-7 h-7 text-xs' : 'w-8 h-8 text-sm'
                      }`}>
                        {user.username?.[0]?.toUpperCase() || user.email[0].toUpperCase()}
                      </div>
                    </div>
                    <span className="hidden sm:block text-sm font-medium text-[#9fb3c9] group-hover:text-[#7ce7c6] transition-colors duration-300 max-w-[100px] truncate">
                      {user.username || user.email.split('@')[0]}
                    </span>
                    <svg 
                      width="14" 
                      height="14" 
                      viewBox="0 0 16 16" 
                      fill="none"
                      className={`text-[#9fb3c9] transition-all duration-300 flex-shrink-0 ${showUserMenu ? 'rotate-180 text-[#7ce7c6]' : ''}`}
                    >
                      <path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                    </svg>
                  </button>

                  {/* Dropdown Menu */}
                  {showUserMenu && (
                    <div className="absolute right-0 mt-3 w-64 bg-[rgba(3,5,16,0.98)] backdrop-blur-2xl border border-[rgba(255,255,255,0.15)] rounded-2xl shadow-[0_12px_48px_rgba(0,0,0,0.5)] overflow-hidden animate-in fade-in slide-in-from-top-2 duration-300">
                      {/* User Info Header */}
                      <div className="p-5 border-b border-[rgba(255,255,255,0.12)] bg-gradient-to-br from-[rgba(124,231,198,0.05)] to-transparent">
                        <div className="flex items-center gap-3">
                          <div className="relative">
                            <div className="absolute inset-0 bg-gradient-to-br from-[#5ad1f5] to-[#7ce7c6] rounded-full blur-md opacity-50"></div>
                            <div className="relative w-12 h-12 rounded-full bg-gradient-to-br from-[#5ad1f5] to-[#7ce7c6] flex items-center justify-center text-[#030510] font-bold text-base shadow-lg">
                              {user.username?.[0]?.toUpperCase() || user.email[0].toUpperCase()}
                            </div>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-semibold text-[#f2f5ff] truncate mb-0.5">
                              {user.fullName || user.username || user.email.split('@')[0]}
                            </div>
                            <div className="text-xs text-[#9fb3c9] truncate">{user.email}</div>
                          </div>
                        </div>
                      </div>
                      
                      {/* Menu Items */}
                      <div className="py-2">
                        <Link
                          to="/gallery"
                          onClick={() => setShowUserMenu(false)}
                          className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-[#9fb3c9] hover:text-[#7ce7c6] hover:bg-[rgba(124,231,198,0.1)] transition-all duration-200 group"
                        >
                          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-[#9fb3c9] group-hover:text-[#7ce7c6] transition-colors">
                            <rect x="2" y="2" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" fill="none"/>
                            <path d="M6 6H10M6 10H10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                          </svg>
                          My Gallery
                        </Link>
                        <Link
                          to="/designer"
                          onClick={() => setShowUserMenu(false)}
                          className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-[#9fb3c9] hover:text-[#7ce7c6] hover:bg-[rgba(124,231,198,0.1)] transition-all duration-200 group"
                        >
                          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-[#9fb3c9] group-hover:text-[#7ce7c6] transition-colors">
                            <path d="M8 2L10 6L14 7L10 8L8 12L6 8L2 7L6 6L8 2Z" stroke="currentColor" strokeWidth="1.5" fill="none"/>
                          </svg>
                          Designer
                        </Link>
                        {user.role === 'admin' && (
                          <Link
                            to="/admin"
                            onClick={() => setShowUserMenu(false)}
                            className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-[#9fb3c9] hover:text-[#7ce7c6] hover:bg-[rgba(124,231,198,0.1)] transition-all duration-200 group"
                          >
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-[#9fb3c9] group-hover:text-[#7ce7c6] transition-colors">
                              <rect x="2" y="2" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" fill="none"/>
                              <path d="M6 6H10M6 8H10M6 10H8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                            </svg>
                            Admin Dashboard
                          </Link>
                        )}
                        <div className="h-px bg-[rgba(255,255,255,0.12)] my-2 mx-2"></div>
                        <button
                          onClick={handleSignOutClick}
                          className="w-full flex items-center gap-3 text-left px-4 py-2.5 text-sm font-medium text-[#9fb3c9] hover:text-[#f43f5e] hover:bg-[rgba(244,63,94,0.1)] transition-all duration-200 group"
                        >
                          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-[#9fb3c9] group-hover:text-[#f43f5e] transition-colors">
                            <path d="M6 14H3C2.44772 14 2 13.5523 2 13V3C2 2.44772 2.44772 2 3 2H6M11 11L14 8M14 8L11 5M14 8H6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                          Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link 
                  to="/signin" 
                  className="hidden sm:flex items-center px-3.5 py-2 text-sm font-medium text-[#9fb3c9] hover:text-[#7ce7c6] transition-all duration-300 rounded-lg hover:bg-[rgba(124,231,198,0.08)] whitespace-nowrap"
                >
                  Sign In
                </Link>
                <button
                  onClick={handleGetStarted}
                  className={`relative bg-gradient-to-r from-[#5ad1f5] to-[#7ce7c6] text-[#081420] font-semibold rounded-xl hover:opacity-90 transition-all duration-300 shadow-lg hover:shadow-[0_0_24px_rgba(124,231,198,0.4)] hover:scale-105 overflow-hidden group whitespace-nowrap ${
                    scrolled ? 'px-4 py-2 text-sm' : 'px-5 py-2.5 text-sm'
                  }`}
                >
                  <span className="relative z-10">Get Started</span>
                  <div className="absolute inset-0 bg-gradient-to-r from-[#7ce7c6] to-[#5ad1f5] opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </button>
              </>
            )}

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden flex flex-col gap-1.5 w-6 h-6 justify-center items-center cursor-pointer bg-transparent border-none p-0 z-50 ml-2"
              aria-label="Toggle menu"
              aria-expanded={mobileMenuOpen}
            >
              <span className={`block w-full h-0.5 bg-[#9fb3c9] transition-all duration-300 ${mobileMenuOpen ? 'rotate-45 translate-y-2' : ''}`}></span>
              <span className={`block w-full h-0.5 bg-[#9fb3c9] transition-all duration-300 ${mobileMenuOpen ? 'opacity-0' : ''}`}></span>
              <span className={`block w-full h-0.5 bg-[#9fb3c9] transition-all duration-300 ${mobileMenuOpen ? '-rotate-45 -translate-y-2' : ''}`}></span>
            </button>
          </div>
        </div>
      </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[rgba(255,255,255,0.12)] animate-in slide-in-from-top-2 duration-300">
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
              <div className="flex flex-col gap-1 py-4">
                <Link
                  to="/marketplace"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-3 text-sm font-medium text-[#9fb3c9] hover:text-[#7ce7c6] hover:bg-[rgba(124,231,198,0.08)] transition-all duration-200 rounded-lg"
                >
                  Marketplace
                </Link>
                <Link
                  to="/designer"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-3 text-sm font-medium text-[#9fb3c9] hover:text-[#7ce7c6] hover:bg-[rgba(124,231,198,0.08)] transition-all duration-200 rounded-lg"
                >
                  Designer
                </Link>
                {isAuth && (
                  <Link
                    to="/gallery"
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-4 py-3 text-sm font-medium text-[#9fb3c9] hover:text-[#7ce7c6] hover:bg-[rgba(124,231,198,0.08)] transition-all duration-200 rounded-lg"
                  >
                    My Gallery
                  </Link>
                )}
                {!isAuth && (
                  <>
                    <div className="h-px bg-[rgba(255,255,255,0.12)] my-2"></div>
                    <Link
                      to="/signin"
                      onClick={() => setMobileMenuOpen(false)}
                      className="px-4 py-3 text-sm font-medium text-[#9fb3c9] hover:text-[#7ce7c6] hover:bg-[rgba(124,231,198,0.08)] transition-all duration-200 rounded-lg"
                    >
                      Sign In
                    </Link>
                    <button
                      onClick={() => {
                        handleGetStarted();
                        setMobileMenuOpen(false);
                      }}
                      className="mt-2 px-4 py-3 text-sm font-semibold bg-gradient-to-r from-[#5ad1f5] to-[#7ce7c6] text-[#081420] rounded-lg hover:opacity-90 transition-opacity shadow-lg"
                    >
                      Get Started
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section - Enhanced with AvatarForge styling */}
      <section className="relative pt-28 sm:pt-32 pb-20 px-6 min-h-[85vh] flex items-center justify-center overflow-visible">
        {/* Animated Background Blobs */}
        <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] bg-[#5ad1f5]/20 rounded-full blur-[120px] animate-blob mix-blend-multiply opacity-50"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-[#7ce7c6]/20 rounded-full blur-[120px] animate-blob animation-delay-2000 mix-blend-multiply opacity-50"></div>
        
        <div className="max-w-7xl mx-auto w-full relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-[rgba(124,231,198,0.3)] shadow-sm backdrop-blur-md mb-8">
              <div className="relative">
                <div className="absolute inset-0 bg-[#7ce7c6] rounded-full blur-md opacity-50"></div>
                <div className="relative w-2 h-2 rounded-full bg-[#7ce7c6] animate-pulse"></div>
              </div>
              <span className="text-xs font-bold text-[#7ce7c6] tracking-wide uppercase">AI-Powered Design Platform</span>
            </div>

            {/* Main Heading with Animated Word Cycling */}
            <h1 className="text-6xl sm:text-7xl lg:text-8xl font-black mb-6 leading-[0.95] tracking-tight">
              Premium vinyl decals.
              <br />
              <span className="relative inline-block">
                Design that transforms
                <div className="absolute -bottom-2 left-0 w-full h-1 bg-gradient-to-r from-[#7ce7c6]/0 via-[#7ce7c6]/50 to-[#7ce7c6]/0"></div>
              </span>
              <br />
              <span className="bg-gradient-to-r from-[#7ce7c6] via-[#5ad1f5] to-[#7ce7c6] bg-clip-text text-transparent animate-[gradient_8s_ease_infinite] bg-[length:200%_auto]">
                any credit card.
              </span>
            </h1>
            
            <p className="text-xl md:text-2xl text-[#9fb3c9] mb-10 max-w-2xl mx-auto leading-relaxed">
              Design custom vinyl decals with holographic foils, matte textures, and precision patterns. 
              Create physical products that customers apply to their cards.
            </p>
            
            <div className="flex gap-4 justify-center flex-wrap">
              <button
                onClick={handleGetStarted}
                className="group relative px-10 py-5 bg-gradient-to-r from-[#5ad1f5] to-[#7ce7c6] text-[#081420] font-bold text-lg rounded-full hover:shadow-[0_0_40px_rgba(124,231,198,0.5)] transition-all duration-300 hover:scale-105 shadow-xl overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-[#7ce7c6] to-[#5ad1f5] opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <span className="relative z-10">Start a Drop</span>
              </button>
              <Link
                to="/marketplace"
                className="px-10 py-5 border-2 border-[rgba(255,255,255,0.2)] rounded-full hover:border-[#7ce7c6]/70 hover:bg-[rgba(124,231,198,0.1)] transition-all duration-300 backdrop-blur-sm shadow-lg hover:shadow-xl font-semibold text-lg"
              >
                Browse Marketplace
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Designer Demo */}
      <DesignerDemo />

      {/* How It Works - Designer CTA Block */}
      <section className="py-32 px-6 relative overflow-hidden">
        {/* Enhanced Background Elements with AvatarForge styling */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,rgba(90,209,245,0.1)_0%,transparent_50%)]"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_70%,rgba(124,231,198,0.08)_0%,transparent_50%)]"></div>
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[#7ce7c6]/8 rounded-full blur-[140px] animate-blob"></div>
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-[#5ad1f5]/6 rounded-full blur-[100px] animate-blob animation-delay-2000"></div>
        
        {/* Floating Shapes */}
        <div className="absolute top-20 left-10 w-20 h-20 border border-[rgba(124,231,198,0.1)] rounded-2xl rotate-12 animate-[spin_20s_linear_infinite]"></div>
        <div className="absolute bottom-20 right-20 w-16 h-16 border border-[rgba(90,209,245,0.1)] rounded-full animate-[spin_15s_linear_infinite_reverse]"></div>
        
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="grid lg:grid-cols-2 gap-16 lg:gap-20 items-center">
            {/* Left Content */}
            <div className="order-2 lg:order-1 space-y-10">
              <div className="space-y-6">
                <div className="group inline-flex items-center gap-3 px-5 py-2.5 rounded-full bg-gradient-to-r from-[rgba(124,231,198,0.15)] to-[rgba(90,209,245,0.15)] border border-[rgba(124,231,198,0.3)] backdrop-blur-md shadow-xl shadow-[#7ce7c6]/20 hover:shadow-2xl hover:shadow-[#7ce7c6]/30 transition-all duration-300">
                  <div className="relative">
                    <div className="absolute inset-0 bg-[#7ce7c6] rounded-full blur-md opacity-50"></div>
                    <div className="relative w-2.5 h-2.5 rounded-full bg-[#7ce7c6] animate-pulse"></div>
                  </div>
                  <svg width="20" height="20" viewBox="0 0 18 18" fill="none" className="text-[#7ce7c6]">
                    <path d="M9 2L11 7L16 8L11 9L9 14L7 9L2 8L7 7L9 2Z" stroke="currentColor" strokeWidth="1.5" fill="none"/>
                  </svg>
                  <span className="text-xs font-black text-[#7ce7c6] uppercase tracking-[0.15em]">AI-Powered Designer</span>
                  <div className="w-px h-3 bg-[rgba(124,231,198,0.3)]"></div>
                  <span className="text-[10px] font-semibold text-[#7ce7c6]/70 uppercase">Live Now</span>
                </div>
                
                <div className="space-y-4">
                  <h2 className="text-5xl md:text-6xl lg:text-7xl font-black leading-[1.1] tracking-tight">
                    <span className="block text-[#f2f5ff]">Design studio</span>
                    <span className="block relative inline-block">
                      <span className="relative bg-gradient-to-r from-[#7ce7c6] via-[#5ad1f5] to-[#7ce7c6] bg-clip-text text-transparent animate-[gradient_8s_ease_infinite] bg-[length:200%_auto]">
                        in your browser
                      </span>
                      <div className="absolute -bottom-2 left-0 w-full h-1 bg-gradient-to-r from-[#7ce7c6]/0 via-[#7ce7c6]/50 to-[#7ce7c6]/0"></div>
                    </span>
                  </h2>
                  
                  <p className="text-[#9fb3c9] text-xl md:text-2xl leading-relaxed max-w-xl font-medium">
                    Professional design tools powered by AI. Create premium vinyl decals with <span className="text-[#7ce7c6] font-semibold">holographic foils</span>, <span className="text-[#7ce7c6] font-semibold">matte textures</span>, and <span className="text-[#7ce7c6] font-semibold">precision patterns</span>—no experience required.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {[
                  { 
                    icon: <svg width="28" height="28" viewBox="0 0 24 24" fill="none"><path d="M12 2L14 8L20 10L14 12L12 18L10 12L4 10L10 8L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/></svg>,
                    title: "Real-time Materials", 
                    desc: "Choose textures & effects instantly",
                    gradient: "from-[#7ce7c6]/10 to-[#5ad1f5]/5"
                  },
                  { 
                    icon: <svg width="28" height="28" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2"/><path d="M12 1V3M12 21V23M4.22 4.22L5.64 5.64M18.36 18.36L19.78 19.78M1 12H3M21 12H23M4.22 19.78L5.64 18.36M18.36 5.64L19.78 4.22" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>,
                    title: "AI Dual Variants", 
                    desc: "Generate two unique designs automatically",
                    gradient: "from-[#5ad1f5]/10 to-[#8fa7ff]/5"
                  },
                  { 
                    icon: <svg width="28" height="28" viewBox="0 0 24 24" fill="none"><path d="M1 12S5 4 12 4s11 8 11 8-4 8-11 8S1 12 1 12Z" stroke="currentColor" strokeWidth="2"/><circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2"/></svg>,
                    title: "Live Preview", 
                    desc: "See your design on card before launch",
                    gradient: "from-[#f6c27b]/10 to-[#7ce7c6]/5"
                  }
                ].map((feature, i) => (
                  <div 
                    key={i} 
                    className="group relative"
                  >
                    <div className={`absolute -inset-0.5 bg-gradient-to-r ${feature.gradient} rounded-2xl blur-lg opacity-0 group-hover:opacity-100 transition-all duration-500`}></div>
                    <div className="relative flex items-start gap-5 p-5 rounded-2xl bg-gradient-to-br from-[rgba(255,255,255,0.08)] to-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.08)] hover:border-[rgba(124,231,198,0.4)] transition-all duration-300 backdrop-blur-sm shadow-lg hover:shadow-xl hover:shadow-[#7ce7c6]/10">
                      <div className="shrink-0 w-14 h-14 rounded-xl bg-gradient-to-br from-[rgba(124,231,198,0.15)] to-[rgba(90,209,245,0.15)] border border-[rgba(124,231,198,0.25)] flex items-center justify-center text-[#7ce7c6] group-hover:scale-110 group-hover:rotate-6 transition-all duration-300 shadow-lg">
                        {feature.icon}
                      </div>
                      <div className="space-y-1.5 flex-1">
                        <div className="text-[#f2f5ff] font-bold text-lg leading-tight">{feature.title}</div>
                        <div className="text-sm text-[#9fb3c9] leading-relaxed">{feature.desc}</div>
                      </div>
                      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="shrink-0 text-[#7ce7c6]/30 group-hover:text-[#7ce7c6] group-hover:translate-x-1 transition-all duration-300">
                        <path d="M7 4L13 10L7 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-4 pt-4">
                <Link
                  to="/designer"
                  className="group relative inline-flex items-center gap-3 px-10 py-5 bg-gradient-to-r from-[#5ad1f5] to-[#7ce7c6] text-[#081420] font-black text-lg rounded-full hover:shadow-[0_0_60px_rgba(124,231,198,0.5)] transition-all duration-300 hover:scale-[1.02] shadow-2xl overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-[#7ce7c6] to-[#5ad1f5] opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  <span className="relative">Launch Designer</span>
                  <svg width="20" height="20" viewBox="0 0 16 16" fill="none" className="relative group-hover:translate-x-2 transition-transform duration-300">
                    <path d="M6 3L11 8L6 13" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </Link>
                <Link
                  to="/marketplace"
                  className="inline-flex items-center gap-2 px-10 py-5 border-2 border-[rgba(255,255,255,0.2)] text-[#f2f5ff] font-bold text-lg rounded-full hover:border-[#7ce7c6]/70 hover:bg-[rgba(124,231,198,0.1)] transition-all duration-300 backdrop-blur-sm shadow-lg hover:shadow-xl"
                >
                  View Examples
                </Link>
              </div>
            </div>

            {/* Right Visual */}
            <div className="order-1 lg:order-2">
              <div className="relative aspect-square max-w-lg mx-auto">
                {/* Multi-layer Background Glow */}
                <div className="absolute inset-0 bg-gradient-to-br from-[#5ad1f5]/30 to-[#7ce7c6]/30 rounded-[3rem] blur-[80px] animate-pulse"></div>
                <div className="absolute inset-8 bg-gradient-to-tl from-[#7ce7c6]/20 to-[#5ad1f5]/20 rounded-[2.5rem] blur-[60px]"></div>
                
                {/* Main Container */}
                <div className="relative h-full bg-gradient-to-br from-[rgba(255,255,255,0.08)] to-[rgba(255,255,255,0.03)] backdrop-blur-2xl border-2 border-[rgba(255,255,255,0.15)] rounded-[2.5rem] overflow-hidden shadow-[0_25px_80px_rgba(0,0,0,0.3)]">
                  {/* Enhanced Grid Pattern */}
                  <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808010_1px,transparent_1px),linear-gradient(to_bottom,#80808010_1px,transparent_1px)] bg-size-[32px_32px]"></div>
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(124,231,198,0.05)_0%,transparent_70%)]"></div>
                  
                  {/* Content */}
                  <div className="relative h-full flex flex-col items-center justify-center p-12">
                    {/* Animated Rings with Enhanced Effects */}
                    <div className="relative">
                      {/* Outer Ring */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-72 h-72 rounded-full border-2 border-[rgba(124,231,198,0.25)] animate-[spin_25s_linear_infinite]">
                          <div className="absolute top-0 left-1/2 w-3 h-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#7ce7c6] shadow-[0_0_20px_rgba(124,231,198,0.8)]"></div>
                        </div>
                      </div>
                      {/* Middle Ring */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-56 h-56 rounded-full border-2 border-[rgba(90,209,245,0.3)] animate-[spin_18s_linear_infinite_reverse]">
                          <div className="absolute top-1/2 right-0 w-2 h-2 translate-x-1/2 -translate-y-1/2 rounded-full bg-[#5ad1f5] shadow-[0_0_15px_rgba(90,209,245,0.8)]"></div>
                        </div>
                      </div>
                      {/* Inner Ring */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-40 h-40 rounded-full border border-[rgba(124,231,198,0.2)] animate-[spin_12s_linear_infinite]"></div>
                      </div>
                      
                      {/* Center Icon Group */}
                      <div className="relative flex flex-col items-center gap-8">
                        <div className="relative group">
                          {/* Glow Effects */}
                          <div className="absolute inset-0 bg-[#7ce7c6]/40 blur-3xl rounded-full scale-150 group-hover:scale-[1.8] transition-transform duration-700"></div>
                          <div className="absolute inset-0 bg-[#5ad1f5]/30 blur-2xl rounded-full scale-125 animate-pulse"></div>
                          
                          {/* Main Icon Container */}
                          <div className="relative w-36 h-36 rounded-[2rem] bg-gradient-to-br from-[rgba(124,231,198,0.3)] to-[rgba(90,209,245,0.3)] border-[3px] border-[rgba(124,231,198,0.5)] flex items-center justify-center backdrop-blur-xl shadow-2xl group-hover:scale-110 transition-transform duration-500">
                            <svg width="72" height="72" viewBox="0 0 24 24" fill="none" className="relative z-10">
                              <path d="M12 2L14 8L20 10L14 12L12 18L10 12L4 10L10 8L12 2Z" stroke="#7ce7c6" strokeWidth="1.5" fill="none"/>
                              <circle cx="12" cy="12" r="10" stroke="#5ad1f5" strokeWidth="0.5" opacity="0.7"/>
                              <circle cx="12" cy="12" r="7" stroke="#7ce7c6" strokeWidth="0.5" opacity="0.5"/>
                              <circle cx="12" cy="12" r="4" stroke="#5ad1f5" strokeWidth="1" opacity="0.3" fill="rgba(90,209,245,0.1)"/>
                            </svg>
                          </div>
                        </div>
                        
                        <div className="text-center space-y-3">
                          <div className="text-7xl font-black bg-gradient-to-br from-[#7ce7c6] via-[#5ad1f5] to-[#7ce7c6] bg-clip-text text-transparent tracking-tighter drop-shadow-[0_0_30px_rgba(124,231,198,0.3)]">
                            AI
                          </div>
                          <div className="space-y-1">
                            <div className="text-base font-black text-[#f2f5ff] uppercase tracking-[0.25em] drop-shadow-lg">
                              Design Engine
                            </div>
                            <div className="flex items-center justify-center gap-2 text-xs text-[#7ce7c6]/70 font-semibold">
                              <div className="w-1 h-1 rounded-full bg-[#7ce7c6] animate-pulse"></div>
                              <span>Neural Network Active</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Enhanced Floating Elements */}
                  <div className="absolute top-8 right-8 flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-[rgba(124,231,198,0.2)] to-[rgba(90,209,245,0.2)] border border-[rgba(124,231,198,0.4)] backdrop-blur-xl shadow-xl">
                    <div className="w-2 h-2 rounded-full bg-[#7ce7c6] animate-pulse shadow-[0_0_10px_rgba(124,231,198,0.8)]"></div>
                    <span className="text-xs font-black text-[#7ce7c6] uppercase tracking-wider">Live</span>
                  </div>
                  
                  <div className="absolute bottom-8 left-8 px-4 py-2 rounded-full bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.15)] backdrop-blur-xl">
                    <span className="text-xs font-semibold text-[#9fb3c9]">Powered by STATE OF THE ART AI Engines</span>
                  </div>
                  
                  {/* Floating Particles */}
                  <div className="absolute top-1/4 left-1/4 w-2 h-2 rounded-full bg-[#7ce7c6]/40 blur-sm animate-[float_6s_ease-in-out_infinite]"></div>
                  <div className="absolute top-3/4 right-1/4 w-1.5 h-1.5 rounded-full bg-[#5ad1f5]/40 blur-sm animate-[float_4s_ease-in-out_infinite_reverse]" style={{ animationDelay: '1s' }}></div>
                  <div className="absolute top-1/2 right-1/3 w-1 h-1 rounded-full bg-[#7ce7c6]/30 blur-sm animate-[float_5s_ease-in-out_infinite]" style={{ animationDelay: '2s' }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Creator CTA Block */}
      <section className="py-32 px-6 relative overflow-hidden border-t border-[rgba(255,255,255,0.06)]">
        {/* Enhanced Background Elements */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_30%,rgba(90,209,245,0.1)_0%,transparent_50%)]"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_70%,rgba(124,231,198,0.08)_0%,transparent_50%)]"></div>
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-[#5ad1f5]/8 rounded-full blur-[120px]"></div>
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-[#7ce7c6]/6 rounded-full blur-[100px] animate-pulse"></div>
        
        {/* Floating Shapes */}
        <div className="absolute top-32 right-16 w-24 h-24 border border-[rgba(90,209,245,0.1)] rounded-full animate-[spin_25s_linear_infinite]"></div>
        <div className="absolute bottom-32 left-16 w-16 h-16 border border-[rgba(124,231,198,0.1)] rounded-2xl rotate-45 animate-[spin_20s_linear_infinite_reverse]"></div>
        
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="grid lg:grid-cols-2 gap-16 lg:gap-20 items-center">
            {/* Left Visual */}
            <div className="relative">
              <div className="relative max-w-lg mx-auto">
                {/* Main Container */}
                <div className="relative aspect-square rounded-3xl overflow-hidden bg-gradient-to-br from-[rgba(255,255,255,0.04)] to-[rgba(255,255,255,0.01)] backdrop-blur-xl border border-[rgba(255,255,255,0.08)] shadow-2xl p-8">
                  {/* Grid Background */}
                  <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808006_1px,transparent_1px),linear-gradient(to_bottom,#80808006_1px,transparent_1px)] bg-[size:40px_40px]"></div>
                  
                  {/* Content */}
                  <div className="relative h-full flex items-center justify-center">
                    <div className="grid grid-cols-2 gap-6 w-full max-w-sm">
                      {[
                        { 
                          icon: <svg width="32" height="32" viewBox="0 0 24 24" fill="none"><path d="M12 2L14 8L20 10L14 12L12 18L10 12L4 10L10 8L12 2Z" stroke="currentColor" strokeWidth="1.5"/></svg>,
                          label: "Design",
                          gradient: "from-[#7ce7c6]/20 to-[#5ad1f5]/20",
                          border: "border-[#7ce7c6]/30"
                        },
                        { 
                          icon: <svg width="32" height="32" viewBox="0 0 24 24" fill="none"><path d="M12 3L16 7L12 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><path d="M16 7H9C6.79 7 5 8.79 5 11V21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>,
                          label: "Launch",
                          gradient: "from-[#5ad1f5]/20 to-[#8fa7ff]/20",
                          border: "border-[#5ad1f5]/30"
                        },
                        { 
                          icon: <svg width="32" height="32" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5"/><path d="M12 6V12L16 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>,
                          label: "Earn",
                          gradient: "from-[#f6c27b]/20 to-[#7ce7c6]/20",
                          border: "border-[#f6c27b]/30"
                        },
                        { 
                          icon: <svg width="32" height="32" viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="1.5"/><path d="M3 9H21M9 21V9" stroke="currentColor" strokeWidth="1.5"/></svg>,
                          label: "Fulfill",
                          gradient: "from-[#8fa7ff]/20 to-[#7ce7c6]/20",
                          border: "border-[#8fa7ff]/30"
                        }
                      ].map((item, i) => (
                        <div 
                          key={i} 
                          className="group relative"
                          style={{ animationDelay: `${i * 0.1}s` }}
                        >
                          <div className={`absolute -inset-1 bg-gradient-to-br ${item.gradient} rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500`}></div>
                          <div className={`relative aspect-square rounded-2xl bg-gradient-to-br from-[rgba(255,255,255,0.06)] to-[rgba(255,255,255,0.02)] border ${item.border} flex flex-col items-center justify-center gap-3 hover:scale-105 hover:border-[#7ce7c6]/60 transition-all duration-300 backdrop-blur-sm`}>
                            <div className="text-[#7ce7c6]">
                              {item.icon}
                            </div>
                            <div className="text-xs font-bold text-[#f2f5ff] uppercase tracking-widest">
                              {item.label}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  {/* Connection Lines */}
                  <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ opacity: 0.15 }}>
                    <line x1="35%" y1="35%" x2="65%" y2="35%" stroke="#7ce7c6" strokeWidth="1" strokeDasharray="4 4"/>
                    <line x1="35%" y1="65%" x2="65%" y2="65%" stroke="#7ce7c6" strokeWidth="1" strokeDasharray="4 4"/>
                    <line x1="35%" y1="35%" x2="35%" y2="65%" stroke="#7ce7c6" strokeWidth="1" strokeDasharray="4 4"/>
                    <line x1="65%" y1="35%" x2="65%" y2="65%" stroke="#7ce7c6" strokeWidth="1" strokeDasharray="4 4"/>
                  </svg>
                </div>
              </div>
            </div>

            {/* Right Content */}
            <div className="space-y-10">
              <div className="space-y-6">
                <div className="group inline-flex items-center gap-3 px-5 py-2.5 rounded-full bg-gradient-to-r from-[rgba(124,231,198,0.15)] to-[rgba(90,209,245,0.15)] border border-[rgba(124,231,198,0.3)] backdrop-blur-md shadow-xl shadow-[#7ce7c6]/20 hover:shadow-2xl hover:shadow-[#7ce7c6]/30 transition-all duration-300">
                  <div className="relative">
                    <div className="absolute inset-0 bg-[#7ce7c6] rounded-full blur-md opacity-50"></div>
                    <div className="relative w-2.5 h-2.5 rounded-full bg-[#7ce7c6] animate-pulse"></div>
                  </div>
                  <svg width="20" height="20" viewBox="0 0 18 18" fill="none" className="text-[#7ce7c6]">
                    <circle cx="9" cy="9" r="7" stroke="currentColor" strokeWidth="1.5" fill="none"/>
                    <path d="M9 5V9L12 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                  <span className="text-xs font-black text-[#7ce7c6] uppercase tracking-[0.15em]">For Creators</span>
                  <div className="w-px h-3 bg-[rgba(124,231,198,0.3)]"></div>
                  <span className="text-[10px] font-semibold text-[#7ce7c6]/70 uppercase">Start Today</span>
                </div>
                
                <div className="space-y-4">
                  <h2 className="text-5xl md:text-6xl lg:text-7xl font-black leading-[1.1] tracking-tight">
                    <span className="block text-[#f2f5ff]">Launch drops,</span>
                    <span className="block relative inline-block">
                      <span className="relative bg-gradient-to-r from-[#7ce7c6] via-[#5ad1f5] to-[#7ce7c6] bg-clip-text text-transparent animate-[gradient_8s_ease_infinite] bg-[length:200%_auto]">
                        earn revenue
                      </span>
                      <div className="absolute -bottom-2 left-0 w-full h-1 bg-gradient-to-r from-[#7ce7c6]/0 via-[#7ce7c6]/50 to-[#7ce7c6]/0"></div>
                    </span>
                  </h2>
                  
                  <p className="text-[#9fb3c9] text-xl md:text-2xl leading-relaxed max-w-xl font-medium">
                    Turn your designs into income. Set your price, duration, and quantity. We handle manufacturing, shipping, and support—you keep <span className="text-[#7ce7c6] font-bold">70%</span> of every sale.
                  </p>
                </div>
              </div>

              {/* Enhanced Stats Cards */}
              <div className="grid grid-cols-3 gap-4">
                {[
                  { 
                    numValue: 0,
                    displayValue: "$0", 
                    prefix: "$",
                    suffix: "",
                    label: "To Start", 
                    desc: "Free forever",
                    icon: <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M3 10H17M17 10L13 6M17 10L13 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
                    gradient: "from-[#7ce7c6]/10 to-[#5ad1f5]/10"
                  },
                  { 
                    numValue: 24,
                    displayValue: "24h",
                    prefix: "",
                    suffix: "h",
                    label: "Avg Launch", 
                    desc: "Go live fast",
                    icon: <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="2"/><path d="M10 5V10L13 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>,
                    gradient: "from-[#5ad1f5]/10 to-[#8fa7ff]/10"
                  },
                  { 
                    numValue: 70,
                    displayValue: "70%",
                    prefix: "",
                    suffix: "%",
                    label: "Your Share", 
                    desc: "Keep more",
                    icon: <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M10 3V10M10 17V10M10 10L16 13M10 10L4 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
                    gradient: "from-[#f6c27b]/10 to-[#7ce7c6]/10"
                  }
                ].map((stat, i) => (
                  <div 
                    key={i} 
                    className="group relative"
                  >
                    <div className={`absolute -inset-0.5 bg-gradient-to-br ${stat.gradient} rounded-2xl blur-lg opacity-0 group-hover:opacity-100 transition-all duration-500`}></div>
                    <div className="relative p-6 rounded-2xl bg-gradient-to-br from-[rgba(255,255,255,0.08)] to-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.1)] hover:border-[rgba(124,231,198,0.4)] transition-all duration-300 backdrop-blur-sm shadow-lg hover:shadow-xl">
                      <div className="flex flex-col items-center text-center space-y-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[rgba(124,231,198,0.15)] to-[rgba(90,209,245,0.15)] border border-[rgba(124,231,198,0.25)] flex items-center justify-center text-[#7ce7c6] group-hover:scale-110 transition-transform duration-300">
                          {stat.icon}
                        </div>
                        <div>
                          <AnimatedNumber
                            value={stat.numValue}
                            prefix={stat.prefix}
                            suffix={stat.suffix}
                            duration={2000}
                            className="text-4xl font-black bg-gradient-to-br from-[#7ce7c6] to-[#5ad1f5] bg-clip-text text-transparent tracking-tight mb-1"
                          />
                          <div className="text-xs font-bold text-[#f2f5ff] uppercase tracking-wider mb-0.5">
                            {stat.label}
                          </div>
                          <div className="text-[10px] text-[#9fb3c9] font-medium">
                            {stat.desc}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Enhanced Benefits List */}
              <div className="space-y-4 pt-2">
                {[
                  { text: "No upfront costs or inventory", icon: "💰" },
                  { text: "We handle production & fulfillment", icon: "📦" },
                  { text: "Get paid when customers order", icon: "✨" }
                ].map((benefit, i) => (
                  <div key={i} className="group flex items-center gap-4 p-4 rounded-xl bg-gradient-to-r from-[rgba(255,255,255,0.04)] to-transparent border border-[rgba(255,255,255,0.06)] hover:border-[rgba(124,231,198,0.3)] transition-all duration-300">
                    <div className="shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br from-[rgba(124,231,198,0.15)] to-[rgba(90,209,245,0.15)] border border-[rgba(124,231,198,0.2)] flex items-center justify-center text-2xl group-hover:scale-110 transition-transform duration-300 shadow-lg">
                      {benefit.icon}
                    </div>
                    <span className="text-base font-semibold text-[#f2f5ff]">{benefit.text}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-4 pt-4">
                <button
                  onClick={handleGetStarted}
                  className="group relative inline-flex items-center gap-3 px-10 py-5 bg-gradient-to-r from-[#5ad1f5] to-[#7ce7c6] text-[#081420] font-black text-lg rounded-full hover:shadow-[0_0_60px_rgba(124,231,198,0.5)] transition-all duration-300 hover:scale-[1.02] shadow-2xl overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-[#7ce7c6] to-[#5ad1f5] opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  <span className="relative">Start Earning</span>
                  <svg width="20" height="20" viewBox="0 0 16 16" fill="none" className="relative group-hover:translate-x-2 transition-transform duration-300">
                    <path d="M6 3L11 8L6 13" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </button>
                <Link
                  to="/marketplace"
                  className="inline-flex items-center gap-2 px-10 py-5 border-2 border-[rgba(255,255,255,0.2)] text-[#f2f5ff] font-bold text-lg rounded-full hover:border-[#7ce7c6]/70 hover:bg-[rgba(124,231,198,0.1)] transition-all duration-300 backdrop-blur-sm shadow-lg hover:shadow-xl"
                >
                  Success Stories
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Minimal FAQ */}
      <section className="py-24 px-6 relative overflow-hidden">
        {/* Background Elements */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(124,231,198,0.03)_0%,transparent_70%)]"></div>
        
        <div className="max-w-3xl mx-auto relative z-10">
          <div className="text-center mb-14 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.08)]">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="text-[#7ce7c6]">
                <circle cx="7" cy="5" r="2" stroke="currentColor" strokeWidth="1.5"/>
                <path d="M7 10V12M4 12H10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
              <span className="text-xs font-bold text-[#9fb3c9] uppercase tracking-wider">FAQ</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight">
              Common <span className="text-[#7ce7c6]">Questions</span>
            </h2>
            <p className="text-[#9fb3c9] text-lg">Everything you need to know to get started</p>
          </div>
          
          <div className="space-y-4">
            {[
              {
                question: "What are vinyl decals?",
                answer: "Premium adhesive stickers with holographic foils and matte textures designed to fit credit cards perfectly."
              },
              {
                question: "Will it damage my card?",
                answer: "No. Removes cleanly without residue. Doesn't interfere with chips, magnetic strips, or contactless payment."
              },
              {
                question: "How do I apply it?",
                answer: "Clean card, peel backing, align carefully, smooth from center to edges. Simple instructions included."
              }
            ].map((faq, i) => (
              <details 
                key={i} 
                className="group bg-gradient-to-br from-[rgba(255,255,255,0.04)] to-[rgba(255,255,255,0.01)] border border-[rgba(255,255,255,0.08)] rounded-xl overflow-hidden hover:border-[#7ce7c6]/40 transition-all duration-300 backdrop-blur-sm"
              >
                <summary className="px-6 py-4 cursor-pointer list-none flex items-center justify-between text-[#f2f5ff] font-semibold group-hover:text-[#7ce7c6] transition-colors">
                  <span className="text-base">{faq.question}</span>
                  <div className="w-8 h-8 rounded-lg bg-[rgba(255,255,255,0.05)] flex items-center justify-center shrink-0 group-hover:bg-[rgba(124,231,198,0.1)] transition-colors">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="shrink-0 group-open:rotate-180 transition-transform duration-300 text-[#7ce7c6]">
                      <path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                    </svg>
                  </div>
                </summary>
                <div className="px-6 pb-4 text-[#9fb3c9] leading-relaxed border-t border-[rgba(255,255,255,0.05)]">
                  <div className="pt-4">{faq.answer}</div>
                </div>
              </details>
            ))}
          </div>

          {/* Additional Help CTA */}
          <div className="mt-12 text-center p-8 rounded-2xl bg-gradient-to-br from-[rgba(124,231,198,0.05)] to-[rgba(90,209,245,0.05)] border border-[rgba(124,231,198,0.15)]">
            <div className="space-y-4">
              <div className="text-2xl font-bold text-[#f2f5ff]">Still have questions?</div>
              <p className="text-[#9fb3c9]">Our support team is here to help you get started</p>
              <Link
                to="/support"
                className="inline-flex items-center gap-2 px-6 py-3 bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.12)] text-[#f2f5ff] font-semibold rounded-lg hover:border-[#7ce7c6]/50 hover:bg-[rgba(124,231,198,0.08)] transition-all duration-300"
              >
                Contact Support
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M6 3L11 8L6 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-24 px-6 border-t border-[rgba(255,255,255,0.06)] relative overflow-hidden">
        {/* Background Elements */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(124,231,198,0.05)_0%,transparent_50%)]"></div>
        
        <div className="max-w-6xl mx-auto relative z-10">
          <div className="text-center mb-16">
            <div className="inline-block px-4 py-2 rounded-full bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.08)] mb-6">
              <span className="text-xs font-bold text-[#7ce7c6] uppercase tracking-widest">Trusted by Thousands</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-[#f2f5ff] mb-3">
              Join a thriving community
            </h2>
            <p className="text-[#9fb3c9] text-lg">Creators worldwide are earning with GALX</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { 
                numValue: 12000,
                suffix: "+",
                label: "Active Creators",
                desc: "Designers earning revenue",
                gradient: "from-[#7ce7c6]/10 to-[#5ad1f5]/10",
                icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M17 21V19C17 17.9391 16.5786 16.9217 15.8284 16.1716C15.0783 15.4214 14.0609 15 13 15H5C3.93913 15 2.92172 15.4214 2.17157 16.1716C1.42143 16.9217 1 17.9391 1 19V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth="2"/><path d="M23 21V19C22.9993 18.1137 22.7044 17.2528 22.1614 16.5523C21.6184 15.8519 20.8581 15.3516 20 15.13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><path d="M16 3.13C16.8604 3.35031 17.623 3.85071 18.1676 4.55232C18.7122 5.25392 19.0078 6.11683 19.0078 7.005C19.0078 7.89318 18.7122 8.75608 18.1676 9.45769C17.623 10.1593 16.8604 10.6597 16 10.88" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
                formatFn: (val: number) => `${(val / 1000).toFixed(0)}K`
              },
              { 
                numValue: 48000,
                suffix: "+",
                label: "Designs Created",
                desc: "Unique card designs",
                gradient: "from-[#5ad1f5]/10 to-[#8fa7ff]/10",
                icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M12 2L14 8L20 10L14 12L12 18L10 12L4 10L10 8L12 2Z" stroke="currentColor" strokeWidth="2"/><circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2"/></svg>,
                formatFn: (val: number) => `${(val / 1000).toFixed(0)}K`
              },
              { 
                numValue: 98,
                suffix: "%",
                label: "Satisfaction",
                desc: "5-star reviews",
                gradient: "from-[#f6c27b]/10 to-[#7ce7c6]/10",
                icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/></svg>,
                formatFn: undefined
              }
            ].map((stat, i) => (
              <div 
                key={i}
                className="group relative"
              >
                <div className={`absolute -inset-1 bg-gradient-to-br ${stat.gradient} rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500`}></div>
                <div className="relative p-8 rounded-2xl bg-gradient-to-br from-[rgba(255,255,255,0.06)] to-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.1)] hover:border-[rgba(124,231,198,0.3)] transition-all duration-300 backdrop-blur-sm text-center space-y-4">
                  <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-br from-[rgba(124,231,198,0.15)] to-[rgba(90,209,245,0.15)] border border-[rgba(124,231,198,0.2)] text-[#7ce7c6] group-hover:scale-110 transition-transform duration-300">
                    {stat.icon}
                  </div>
                  <div>
                    {stat.formatFn ? (
                      <AnimatedNumberFormatted
                        value={stat.numValue}
                        suffix={stat.suffix}
                        formatFn={stat.formatFn}
                        duration={2500}
                        className="text-5xl md:text-6xl font-black bg-gradient-to-br from-[#7ce7c6] to-[#5ad1f5] bg-clip-text text-transparent mb-2 tracking-tight"
                      />
                    ) : (
                      <AnimatedNumber
                        value={stat.numValue}
                        suffix={stat.suffix}
                        duration={2500}
                        className="text-5xl md:text-6xl font-black bg-gradient-to-br from-[#7ce7c6] to-[#5ad1f5] bg-clip-text text-transparent mb-2 tracking-tight"
                      />
                    )}
                    <div className="text-base font-bold text-[#f2f5ff] mb-1">
                      {stat.label}
                    </div>
                    <div className="text-sm text-[#9fb3c9]">
                      {stat.desc}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-32 px-6 relative overflow-hidden">
        {/* Background Elements */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(124,231,198,0.08)_0%,transparent_60%)]"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#7ce7c6]/5 rounded-full blur-[100px]"></div>
        
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="space-y-8">
            {/* Badge */}
            <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-gradient-to-r from-[rgba(124,231,198,0.12)] to-[rgba(90,209,245,0.12)] border border-[rgba(124,231,198,0.25)] backdrop-blur-sm shadow-lg shadow-[#7ce7c6]/10">
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="text-[#7ce7c6]">
                <path d="M9 1L11 7L17 8L11 9L9 15L7 9L1 8L7 7L9 1Z" stroke="currentColor" strokeWidth="1.5" fill="none"/>
              </svg>
              <span className="text-xs font-bold text-[#7ce7c6] uppercase tracking-widest">Start Creating Today</span>
            </div>
            
            {/* Heading */}
            <div className="space-y-4">
              <h2 className="text-5xl md:text-6xl lg:text-7xl font-bold leading-tight tracking-tight">
                Ready to{" "}
                <span className="bg-gradient-to-r from-[#7ce7c6] via-[#5ad1f5] to-[#7ce7c6] bg-clip-text text-transparent">
                  launch
                </span>
                <br />
                your first drop?
              </h2>
              <p className="text-xl md:text-2xl text-[#9fb3c9] max-w-2xl mx-auto leading-relaxed inline-flex items-baseline justify-center flex-wrap gap-2">
                <span>Join</span>
                <AnimatedNumberFormatted
                  value={12000}
                  suffix="+"
                  formatFn={(val: number) => `${(val / 1000).toFixed(0)},000`}
                  duration={2500}
                  className="text-[#7ce7c6] font-semibold"
                />
                <span>creators designing premium vinyl decals with AI-powered tools. Free forever.</span>
              </p>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
              <button
                onClick={handleGetStarted}
                className="group inline-flex items-center gap-3 px-10 py-5 bg-gradient-to-r from-[#5ad1f5] to-[#7ce7c6] text-[#081420] font-bold text-lg rounded-full hover:shadow-[0_0_50px_rgba(124,231,198,0.5)] transition-all duration-300 hover:scale-105 shadow-2xl overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-[#7ce7c6] to-[#5ad1f5] opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <span className="relative z-10">{isAuth ? 'Go to Designer' : 'Get Started Free'}</span>
                <svg width="20" height="20" viewBox="0 0 16 16" fill="none" className="relative z-10 group-hover:translate-x-1 transition-transform duration-300">
                  <path d="M6 3L11 8L6 13" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
              
              <Link
                to="/marketplace"
                className="inline-flex items-center gap-2 px-10 py-5 border-2 border-[rgba(255,255,255,0.2)] text-[#f2f5ff] font-bold text-lg rounded-full hover:border-[#7ce7c6]/60 hover:bg-[rgba(124,231,198,0.08)] transition-all duration-300 backdrop-blur-sm"
              >
                Explore Marketplace
              </Link>
            </div>

            {/* Social Proof */}
            <div className="pt-8 flex flex-wrap items-center justify-center gap-8 text-sm text-[#9fb3c9]">
              <div className="flex items-center gap-2">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-[#7ce7c6]">
                  <path d="M2 6L5 9L10 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <span>No credit card required</span>
              </div>
              <div className="flex items-center gap-2">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-[#7ce7c6]">
                  <path d="M2 6L5 9L10 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <span>Free forever</span>
              </div>
              <div className="flex items-center gap-2">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-[#7ce7c6]">
                  <path d="M2 6L5 9L10 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <span>Launch in minutes</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Enhanced Footer */}
      <footer className="mt-20 pt-16 pb-12 px-6 border-t border-[rgba(255,255,255,0.12)] bg-gradient-to-b from-transparent to-[rgba(255,255,255,0.02)]">
        <div className="max-w-7xl mx-auto">
          {/* Main Footer Content */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
            {/* Brand Section */}
            <div className="lg:col-span-1">
              <Link to="/" className="inline-block mb-4 group">
                <div className="text-2xl font-bold text-[#f2f5ff] mb-2 group-hover:text-[#7ce7c6] transition-colors duration-300">
                  GALX
                </div>
                <div className="text-sm text-[#9fb3c9] leading-relaxed">
                  Premium vinyl decals for credit cards. Design that transforms.
                </div>
              </Link>
              {/* Social Links */}
              <div className="flex gap-3 mt-6">
                <a
                  href="#"
                  aria-label="Twitter"
                  className="w-10 h-10 rounded-lg bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.12)] flex items-center justify-center text-[#9fb3c9] hover:text-[#7ce7c6] hover:border-[#7ce7c6]/50 hover:bg-[rgba(124,231,198,0.1)] transition-all duration-300 hover:scale-110 hover:shadow-[0_0_20px_rgba(124,231,198,0.2)]"
                >
                  <IconX size={18} />
                </a>
                <a
                  href="#"
                  aria-label="Instagram"
                  className="w-10 h-10 rounded-lg bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.12)] flex items-center justify-center text-[#9fb3c9] hover:text-[#7ce7c6] hover:border-[#7ce7c6]/50 hover:bg-[rgba(124,231,198,0.1)] transition-all duration-300 hover:scale-110 hover:shadow-[0_0_20px_rgba(124,231,198,0.2)]"
                >
                  <IconCamera size={18} />
                </a>
                <a
                  href="#"
                  aria-label="Discord"
                  className="w-10 h-10 rounded-lg bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.12)] flex items-center justify-center text-[#9fb3c9] hover:text-[#7ce7c6] hover:border-[#7ce7c6]/50 hover:bg-[rgba(124,231,198,0.1)] transition-all duration-300 hover:scale-110 hover:shadow-[0_0_20px_rgba(124,231,198,0.2)]"
                >
                  <IconChat size={18} />
                </a>
              </div>
            </div>

            {/* Product Links */}
            <div>
              <h5 className="text-sm font-bold text-[#f2f5ff] mb-4 uppercase tracking-wider">
                Product
              </h5>
              <nav className="flex flex-col gap-3">
                <Link
                  to="/marketplace"
                  className="text-sm text-[#9fb3c9] hover:text-[#7ce7c6] transition-all duration-300 hover:translate-x-1 inline-block w-fit"
                >
                  Marketplace
                </Link>
                <Link
                  to="/designer"
                  className="text-sm text-[#9fb3c9] hover:text-[#7ce7c6] transition-all duration-300 hover:translate-x-1 inline-block w-fit"
                >
                  Designer
                </Link>
                {isAuth && (
                  <Link
                    to="/gallery"
                    className="text-sm text-[#9fb3c9] hover:text-[#7ce7c6] transition-all duration-300 hover:translate-x-1 inline-block w-fit"
                  >
                    My Gallery
                  </Link>
                )}
                {isAuth && (
                  <Link
                    to="/seller"
                    className="text-sm text-[#9fb3c9] hover:text-[#7ce7c6] transition-all duration-300 hover:translate-x-1 inline-block w-fit"
                  >
                    Seller Dashboard
                  </Link>
                )}
              </nav>
            </div>

            {/* Resources Links */}
            <div>
              <h5 className="text-sm font-bold text-[#f2f5ff] mb-4 uppercase tracking-wider">
                Resources
              </h5>
              <nav className="flex flex-col gap-3">
                <Link
                  to="/support"
                  className="text-sm text-[#9fb3c9] hover:text-[#7ce7c6] transition-all duration-300 hover:translate-x-1 inline-block w-fit"
                >
                  Support
                </Link>
                <Link
                  to="/privacy"
                  className="text-sm text-[#9fb3c9] hover:text-[#7ce7c6] transition-all duration-300 hover:translate-x-1 inline-block w-fit"
                >
                  Privacy Policy
                </Link>
                <Link
                  to="/terms"
                  className="text-sm text-[#9fb3c9] hover:text-[#7ce7c6] transition-all duration-300 hover:translate-x-1 inline-block w-fit"
                >
                  Terms of Service
                </Link>
                {!isAuth && (
                  <Link
                    to="/signup"
                    className="text-sm text-[#9fb3c9] hover:text-[#7ce7c6] transition-all duration-300 hover:translate-x-1 inline-block w-fit"
                  >
                    Get Started
                  </Link>
                )}
              </nav>
            </div>

            {/* CTA Section */}
            <div>
              <h5 className="text-sm font-bold text-[#f2f5ff] mb-4 uppercase tracking-wider">
                Ready to start?
              </h5>
              <p className="text-sm text-[#9fb3c9] mb-6 leading-relaxed">
                Join thousands of creators designing premium vinyl decals.
              </p>
              <button
                onClick={handleGetStarted}
                className="px-6 py-3 bg-gradient-to-r from-[#5ad1f5] to-[#7ce7c6] text-[#081420] font-semibold rounded-lg hover:opacity-90 transition-all duration-300 shadow-lg hover:shadow-[0_0_30px_rgba(124,231,198,0.3)] hover:scale-105"
              >
                {isAuth ? 'Go to Designer' : 'Get Started Free'}
              </button>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="pt-8 border-t border-[rgba(255,255,255,0.12)] flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-sm text-[#9fb3c9]">
              © 2025 GALX. All rights reserved.
            </div>
            <div className="flex gap-6 text-sm">
              <Link
                to="/privacy"
                className="text-[#9fb3c9] hover:text-[#7ce7c6] transition-colors duration-300"
              >
                Privacy
              </Link>
              <Link
                to="/terms"
                className="text-[#9fb3c9] hover:text-[#7ce7c6] transition-colors duration-300"
              >
                Terms
              </Link>
              <Link
                to="/support"
                className="text-[#9fb3c9] hover:text-[#7ce7c6] transition-colors duration-300"
              >
                Support
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

