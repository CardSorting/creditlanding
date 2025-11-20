import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { gallery } from "../data/landing";
import { DesignerDemo } from "../components/landing/DesignerDemo";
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

  const featuredDesigns = gallery.filter(item => item.featured || item.trending).slice(0, 6);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#030510]">
        <div className="text-accent text-xl">GALX</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#030510] text-[#f2f5ff]">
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

      {/* Hero Section */}
      <section className="pt-28 sm:pt-32 pb-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-6xl md:text-7xl font-bold mb-6 leading-tight tracking-tight">
            Premium vinyl decals.
            <br />
            Design that transforms
            <br />
            any credit card.
          </h1>
          <p className="text-xl text-[#9fb3c9] mb-10 max-w-2xl mx-auto leading-relaxed">
            Design custom vinyl decals with holographic foils, matte textures, and precision patterns. 
            Create physical products that customers apply to their cards.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <button
              onClick={handleGetStarted}
              className="px-8 py-4 bg-gradient-to-r from-[#5ad1f5] to-[#7ce7c6] text-[#081420] font-semibold rounded-lg hover:opacity-90 transition-opacity shadow-lg"
            >
              Start a Drop
            </button>
            <Link
              to="/marketplace"
              className="px-8 py-4 border border-[rgba(255,255,255,0.12)] rounded-lg hover:border-[#7ce7c6]/50 transition-colors"
            >
              Browse Marketplace
            </Link>
          </div>
        </div>
      </section>

      {/* Interactive Designer Demo */}
      <DesignerDemo />

      {/* Gallery Preview */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Featured Designs</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {featuredDesigns.map((item) => (
              <div
                key={item.id}
                className="aspect-4/3 rounded-xl overflow-hidden border border-[rgba(255,255,255,0.12)] hover:border-[#7ce7c6]/50 transition-colors cursor-pointer group"
              >
                <div
                  className="w-full h-full relative"
                  style={{
                    background: `linear-gradient(135deg, ${item.colors[0]}, ${item.colors[1]})`,
                  }}
                >
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity text-white font-semibold">
                      {item.name}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="text-center mt-12">
            <Link
              to="/marketplace"
              className="text-[#7ce7c6] hover:text-[#5ad1f5] transition-colors font-medium"
            >
              View All Designs →
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-20 px-6 border-t border-[rgba(255,255,255,0.12)]">
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-[#7ce7c6] mb-2">12K+</div>
              <div className="text-sm text-[#9fb3c9]">Active Creators</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-[#7ce7c6] mb-2">48K+</div>
              <div className="text-sm text-[#9fb3c9]">Designs Created</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-[#7ce7c6] mb-2">98%</div>
              <div className="text-sm text-[#9fb3c9]">Satisfaction</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-6">Ready to create?</h2>
          <p className="text-xl text-[#9fb3c9] mb-8">
            Join thousands of creators designing premium vinyl decals.
          </p>
          <button
            onClick={handleGetStarted}
            className="px-8 py-4 bg-gradient-to-r from-[#5ad1f5] to-[#7ce7c6] text-[#081420] font-semibold rounded-lg hover:opacity-90 transition-opacity shadow-lg"
          >
            {isAuth ? 'Go to Designer' : 'Get Started Free'}
          </button>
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

