import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { gallery } from "../data/landing";
import { DesignerDemo } from "../components/landing/DesignerDemo";

export function LandingPageMinimal() {
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  const { isAuth } = useAuth();

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
      document.body.classList.add('loaded');
    }, 300);
    return () => clearTimeout(timer);
  }, []);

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
      {/* Minimal Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 px-6 py-4 backdrop-blur-md bg-[#030510]/80 border-b border-[rgba(255,255,255,0.12)]">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link to="/" className="text-xl font-bold text-[#f2f5ff] hover:text-[#7ce7c6] transition-colors">
            GALX
          </Link>
          <div className="flex items-center gap-4">
            {isAuth ? (
              <Link to="/designer" className="text-sm text-[#9fb3c9] hover:text-[#f2f5ff] transition-colors">
                Designer
              </Link>
            ) : (
              <Link to="/signin" className="text-sm text-[#9fb3c9] hover:text-[#f2f5ff] transition-colors">
                Sign In
              </Link>
            )}
            <button
              onClick={handleGetStarted}
              className="px-6 py-2 bg-gradient-to-r from-[#5ad1f5] to-[#7ce7c6] text-[#081420] font-semibold rounded-lg hover:opacity-90 transition-opacity"
            >
              {isAuth ? 'Design' : 'Get Started'}
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6">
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
                className="aspect-[4/3] rounded-xl overflow-hidden border border-[rgba(255,255,255,0.12)] hover:border-[#7ce7c6]/50 transition-colors cursor-pointer group"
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

      {/* Minimal Footer */}
      <footer className="py-12 px-6 border-t border-[rgba(255,255,255,0.12)]">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-[#9fb3c9] text-sm">
            © 2025 GALX. All rights reserved.
          </div>
          <div className="flex gap-6 text-sm">
            <Link to="/privacy" className="text-[#9fb3c9] hover:text-[#f2f5ff] transition-colors">
              Privacy
            </Link>
            <Link to="/terms" className="text-[#9fb3c9] hover:text-[#f2f5ff] transition-colors">
              Terms
            </Link>
            <Link to="/support" className="text-[#9fb3c9] hover:text-[#f2f5ff] transition-colors">
              Support
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

