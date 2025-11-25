'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from './Button';
import { ArrowRight, Menu, X, Home, ImageIcon, ShoppingBag, Wallet } from 'lucide-react';
import { CartIcon } from '../cart/CartIcon';
import { CartSidebar } from '../cart/CartSidebar';
import { useWallet } from '../../contexts/WalletContext';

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
  const [isCartOpen, setIsCartOpen] = useState(false);
  const router = useRouter();
  const { balance, isLoading: walletLoading } = useWallet();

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
      <header
        className={`fixed top-0 left-0 right-0 z-50 backdrop-blur-xl ${
          isScrolled 
            ? 'bg-black/70 border-b border-white/10 shadow-[0_4px_30px_rgba(0,0,0,0.3)]' 
            : 'bg-black/40 border-b border-white/5'
        }`}
      >
        <div className="container mx-auto px-4 md:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 md:h-20">
            {/* Desktop Logo */}
            <div className="hidden md:flex items-center gap-2 cursor-pointer">
              <div className="w-9 h-9 bg-gradient-to-br from-[#5ad1f5] via-[#66d9f0] to-[#7ce7c6] rounded-xl shadow-lg shadow-primary-500/30 flex items-center justify-center text-[#030510] font-black text-xl shrink-0">
                <span className="text-[#030510]">G</span>
              </div>
              <h1 className="text-xl font-bold tracking-tight">
                <span className="bg-gradient-to-r from-[#5ad1f5] to-[#7ce7c6] bg-clip-text text-transparent">GALX</span>
              </h1>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-6 md:ml-12 lg:ml-16">
              {navItems.map((item) => {
                const Icon = item.icon;
                const content = (
                  <>
                    {Icon && <Icon className="w-4 h-4 mr-1.5" />}
                    {item.name}
                  </>
                );
                
                return item.type === 'route' ? (
                  <Link
                    key={item.name}
                    href={item.href}
                    className="flex items-center text-sm font-medium text-white/70 hover:text-white"
                  >
                    {content}
                  </Link>
                ) : (
                  <a
                    key={item.name}
                    onClick={(e) => handleNavClick(item, e)}
                    href={item.href}
                    className="flex items-center text-sm font-medium text-white/70 hover:text-white cursor-pointer"
                  >
                    {content}
                  </a>
                );
              })}
            </nav>

            {/* Desktop Actions - Cart, Wallet, CTA */}
            <div className="hidden md:flex items-center gap-4 md:ml-auto">
              {/* Cart Icon */}
              <div className="flex items-center">
                <CartIcon 
                  onClick={() => setIsCartOpen(true)} 
                  className="hover:opacity-80 transition-opacity"
                />
              </div>
              
              {/* Wallet Balance */}
              <button
                onClick={() => router.push('/credits')}
                className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-all"
                aria-label="View wallet"
              >
                <Wallet className="w-4 h-4 text-white" />
                <span className="text-sm font-semibold text-white">
                  {walletLoading ? '...' : balance.toLocaleString()}
                </span>
              </button>
              
              {/* Get Started Button */}
              <Button
                variant="magical"
                size="sm"
                onClick={onStart}
                icon={<ArrowRight className="w-4 h-4" />}
                className="h-10 px-6 text-sm bg-gradient-to-r from-purple-500 to-cyan-500 text-white hover:from-purple-600 hover:to-cyan-600 rounded-full font-semibold shadow-[0_0_20px_rgba(168,85,247,0.3)] hover:shadow-[0_0_30px_rgba(168,85,247,0.5)]"
              >
                Get Started
              </Button>
            </div>

            {/* Mobile Logo */}
            <div className="md:hidden flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-[#5ad1f5] via-[#66d9f0] to-[#7ce7c6] rounded-lg shadow-lg shadow-primary-500/30 flex items-center justify-center text-[#030510] font-black text-lg">
                <span className="text-[#030510]">G</span>
              </div>
              <h1 className="text-lg font-bold tracking-tight">
                <span className="bg-gradient-to-r from-[#5ad1f5] to-[#7ce7c6] bg-clip-text text-transparent">GALX</span>
              </h1>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden w-10 h-10 flex items-center justify-center rounded-lg bg-white/5 border border-white/10 hover:bg-white/10"
            >
              {isMobileMenuOpen ? (
                <X className="w-5 h-5 text-white" />
              ) : (
                <Menu className="w-5 h-5 text-white" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="fixed top-16 left-0 right-0 z-40 md:hidden bg-black/95 backdrop-blur-2xl border-b border-white/10">
          <nav className="container mx-auto px-4 py-6 flex flex-col gap-4">
            {navItems.map((item) => {
              const Icon = item.icon;
              const content = (
                <span className="flex items-center">
                  {Icon && <Icon className="w-4 h-4 mr-2" />}
                  {item.name}
                </span>
              );
              
              return item.type === 'route' ? (
                <Link
                  key={item.name}
                  href={item.href}
                  className="text-base font-medium text-white/70 hover:text-white py-2 border-b border-white/5 hover:border-white/20 block"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {content}
                </Link>
              ) : (
                <a
                  key={item.name}
                  onClick={(e) => handleNavClick(item, e)}
                  href={item.href}
                  className="text-base font-medium text-white/70 hover:text-white py-2 border-b border-white/5 hover:border-white/20 cursor-pointer"
                >
                  {content}
                </a>
              );
            })}
            {/* Mobile Cart & Wallet */}
            <div className="pt-4 border-t border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-white/70">Cart</span>
                <CartIcon 
                  onClick={() => {
                    setIsCartOpen(true);
                    setIsMobileMenuOpen(false);
                  }} 
                  className="hover:opacity-80 transition-opacity"
                />
              </div>
              <button
                onClick={() => {
                  router.push('/credits');
                  setIsMobileMenuOpen(false);
                }}
                className="w-full flex items-center justify-between px-4 py-3 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-all"
                aria-label="View wallet"
              >
                <div className="flex items-center gap-2">
                  <Wallet className="w-5 h-5 text-white" />
                  <span className="text-sm font-medium text-white/70">Wallet</span>
                </div>
                <span className="text-sm font-semibold text-white">
                  {walletLoading ? '...' : balance.toLocaleString()} credits
                </span>
              </button>
            </div>
            
            <div className="pt-2">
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
            </div>
          </nav>
        </div>
      )}
      
      {/* Cart Sidebar */}
      <CartSidebar isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </>
  );
}

