'use client';

import { Suspense } from 'react';
import { StackProvider, StackTheme } from '@stackframe/react';
import { stackClientApp } from '../stack';
import { AuthProvider } from '../contexts/AuthContext';
import { WalletProvider } from '../contexts/WalletContext';
import { MarketplaceProvider } from '../contexts/MarketplaceContext';
import { CartProvider } from '../contexts/CartContext';

function AuthLoadingFallback() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-[#030510]">
      <div className="flex flex-col items-center gap-4">
        <div className="animate-pulse text-[#f2f5ff] text-lg font-medium">Loading...</div>
      </div>
    </div>
  );
}

function AuthProviderWithSuspense({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<AuthLoadingFallback />}>
      <AuthProvider>
        {children}
      </AuthProvider>
    </Suspense>
  );
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <StackProvider app={stackClientApp}>
      <StackTheme>
        <AuthProviderWithSuspense>
          <WalletProvider>
            <MarketplaceProvider>
              <CartProvider>
                {children}
              </CartProvider>
            </MarketplaceProvider>
          </WalletProvider>
        </AuthProviderWithSuspense>
      </StackTheme>
    </StackProvider>
  );
}

