import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { IconX, IconCamera, IconChat } from "../icons";

export function Footer() {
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
    <footer className="mt-30 pt-20 pb-12 border-t border-border scroll-reveal footer-section">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 footer-content">
        <div className="footer-brand">
          <Link to="/" className="flex items-center gap-3 text-text no-underline transition-opacity duration-300 hover:opacity-80 footer-logo-link">
            <div className="logo-glyph" />
            <div>
              <div className="text-xl font-bold mb-1 footer-brand-name">GALX</div>
              <div className="text-sm text-muted footer-tagline">Premium vinyl decals for credit cards</div>
            </div>
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-3 gap-8 col-span-1 md:col-span-2 lg:col-span-2 footer-links">
          <div className="footer-column">
            <h5 className="text-sm font-bold text-text mb-4 uppercase tracking-wide">Product</h5>
            {isLandingPage ? (
              <>
                <a href="#features" className="block mb-3 text-sm text-muted no-underline transition-all duration-300 hover:text-text hover:translate-x-1">Features</a>
                <a href="#gallery" className="block mb-3 text-sm text-muted no-underline transition-all duration-300 hover:text-text hover:translate-x-1">Gallery</a>
                <a href="#process" className="block mb-3 text-sm text-muted no-underline transition-all duration-300 hover:text-text hover:translate-x-1">Process</a>
                <a href="#pricing" className="block mb-3 text-sm text-muted no-underline transition-all duration-300 hover:text-text hover:translate-x-1">Pricing</a>
              </>
            ) : (
              <>
                <Link to="/#features" className="block mb-3 text-sm text-muted no-underline transition-all duration-300 hover:text-text hover:translate-x-1">Features</Link>
                {isAuth && <Link to="/gallery" className="block mb-3 text-sm text-muted no-underline transition-all duration-300 hover:text-text hover:translate-x-1">My Gallery</Link>}
                {isAuth && <Link to="/designer" className="block mb-3 text-sm text-muted no-underline transition-all duration-300 hover:text-text hover:translate-x-1">Designer</Link>}
                {isAuth && <Link to="/marketplace" className="block mb-3 text-sm text-muted no-underline transition-all duration-300 hover:text-text hover:translate-x-1">Marketplace</Link>}
                {!isAuth && <Link to="/#gallery" className="block mb-3 text-sm text-muted no-underline transition-all duration-300 hover:text-text hover:translate-x-1">Gallery</Link>}
                {!isAuth && <Link to="/#process" className="block mb-3 text-sm text-muted no-underline transition-all duration-300 hover:text-text hover:translate-x-1">Process</Link>}
                {!isAuth && <Link to="/#pricing" className="block mb-3 text-sm text-muted no-underline transition-all duration-300 hover:text-text hover:translate-x-1">Pricing</Link>}
              </>
            )}
          </div>
          <div className="footer-column">
            <h5 className="text-sm font-bold text-text mb-4 uppercase tracking-wide">Platform</h5>
            {isAuth ? (
              <>
                <Link to="/gallery" className="block mb-3 text-sm text-muted no-underline transition-all duration-300 hover:text-text hover:translate-x-1">My Gallery</Link>
                <Link to="/designer" className="block mb-3 text-sm text-muted no-underline transition-all duration-300 hover:text-text hover:translate-x-1">Designer</Link>
                <Link to="/marketplace" className="block mb-3 text-sm text-muted no-underline transition-all duration-300 hover:text-text hover:translate-x-1">Marketplace</Link>
              </>
            ) : (
              <>
                <Link to="/signin" className="block mb-3 text-sm text-muted no-underline transition-all duration-300 hover:text-text hover:translate-x-1">Sign In</Link>
                <Link to="/signup" className="block mb-3 text-sm text-muted no-underline transition-all duration-300 hover:text-text hover:translate-x-1">Sign Up</Link>
                <Link to="/" className="block mb-3 text-sm text-muted no-underline transition-all duration-300 hover:text-text hover:translate-x-1">Learn More</Link>
              </>
            )}
          </div>
          <div className="footer-column">
            <h5 className="text-sm font-bold text-text mb-4 uppercase tracking-wide">Resources</h5>
            {isLandingPage ? (
              <>
                <a href="#features" className="block mb-3 text-sm text-muted no-underline transition-all duration-300 hover:text-text hover:translate-x-1">Features</a>
                <a href="#process" className="block mb-3 text-sm text-muted no-underline transition-all duration-300 hover:text-text hover:translate-x-1">How It Works</a>
                <a href="#pricing" className="block mb-3 text-sm text-muted no-underline transition-all duration-300 hover:text-text hover:translate-x-1">Pricing</a>
                <a href="#faq" className="block mb-3 text-sm text-muted no-underline transition-all duration-300 hover:text-text hover:translate-x-1">FAQ</a>
                <Link to="/support" className="block mb-3 text-sm text-muted no-underline transition-all duration-300 hover:text-text hover:translate-x-1">Support</Link>
              </>
            ) : (
              <>
                <Link to="/" className="block mb-3 text-sm text-muted no-underline transition-all duration-300 hover:text-text hover:translate-x-1">Home</Link>
                <Link to="/#process" className="block mb-3 text-sm text-muted no-underline transition-all duration-300 hover:text-text hover:translate-x-1">How It Works</Link>
                <Link to="/#pricing" className="block mb-3 text-sm text-muted no-underline transition-all duration-300 hover:text-text hover:translate-x-1">Pricing</Link>
                <Link to="/#faq" className="block mb-3 text-sm text-muted no-underline transition-all duration-300 hover:text-text hover:translate-x-1">FAQ</Link>
                <Link to="/support" className="block mb-3 text-sm text-muted no-underline transition-all duration-300 hover:text-text hover:translate-x-1">Support</Link>
              </>
            )}
          </div>
        </div>
        <div className="flex flex-col items-start gap-4 footer-cta">
          <h5 className="text-sm font-bold text-text mb-2 uppercase tracking-wide">Ready to start?</h5>
          <button className="btn btn-primary" onClick={handleGetStarted}>
            {isAuth ? 'Go to Designer' : 'Get Started'}
          </button>
          <div className="flex gap-4 mt-4 footer-social">
            <a href="#" aria-label="Twitter" className="flex items-center justify-center w-10 h-10 rounded-lg bg-surface border border-border text-muted transition-all duration-300 hover:text-accent hover:border-accent/50 hover:scale-110">
              <IconX size={18} />
            </a>
            <a href="#" aria-label="Instagram" className="flex items-center justify-center w-10 h-10 rounded-lg bg-surface border border-border text-muted transition-all duration-300 hover:text-accent hover:border-accent/50 hover:scale-110">
              <IconCamera size={18} />
            </a>
            <a href="#" aria-label="Discord" className="flex items-center justify-center w-10 h-10 rounded-lg bg-surface border border-border text-muted transition-all duration-300 hover:text-accent hover:border-accent/50 hover:scale-110">
              <IconChat size={18} />
            </a>
          </div>
        </div>
      </div>
      <div className="mt-12 pt-8 border-t border-border flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted footer-bottom">
        <div>© 2025 GALX. All rights reserved.</div>
        <div className="flex gap-6 footer-legal">
          <Link to="/privacy" className="text-muted no-underline transition-colors duration-300 hover:text-text">Privacy</Link>
          <Link to="/terms" className="text-muted no-underline transition-colors duration-300 hover:text-text">Terms</Link>
          <a href="#cookies" className="text-muted no-underline transition-colors duration-300 hover:text-text">Cookies</a>
        </div>
      </div>
    </footer>
  );
}