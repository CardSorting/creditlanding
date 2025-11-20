import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { CreditDisplayCompact } from "../CreditDisplay";
import { getWalletSummary } from "../../services/marketplace";

export function LandingNavbar() {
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
    <nav className={`fixed top-0 left-0 right-0 z-50 px-6 py-4 backdrop-blur-md bg-surface/80 border-b border-border transition-all duration-300 ${scrolled ? 'bg-surface-strong shadow-lg' : ''} nav`} role="navigation" aria-label="Main navigation">
      <Link to="/" className="flex items-center gap-3 text-xl font-bold text-text hover:text-accent transition-colors duration-300 nav-logo">
        <div className="logo-glyph" aria-hidden="true" />
        <span>GALX</span>
      </Link>
      <button 
        className="md:hidden flex flex-col gap-1.5 w-6 h-6 justify-center items-center cursor-pointer bg-transparent border-none p-0 z-50 mobile-menu-toggle"
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        aria-label="Toggle menu"
        aria-expanded={mobileMenuOpen}
      >
        <span className={`block w-full h-0.5 bg-text transition-all duration-300 ${mobileMenuOpen ? 'rotate-45 translate-y-2' : ''}`}></span>
        <span className={`block w-full h-0.5 bg-text transition-all duration-300 ${mobileMenuOpen ? 'opacity-0' : ''}`}></span>
        <span className={`block w-full h-0.5 bg-text transition-all duration-300 ${mobileMenuOpen ? '-rotate-45 -translate-y-2' : ''}`}></span>
      </button>
      <div className={`flex items-center gap-3 text-[13px] nav-links ${mobileMenuOpen ? 'nav-links-open' : ''}`}>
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
              className="flex items-center mr-3 no-underline transition-all duration-200 hover:scale-105 hover:opacity-90 active:scale-95 nav-credits"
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