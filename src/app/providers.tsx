'use client';

import { StackProvider, StackTheme } from '@stackframe/react';
import { stackClientApp } from '../stack';
import { AuthProvider } from '../contexts/AuthContext';
import { WalletProvider } from '../contexts/WalletContext';
import { MarketplaceProvider } from '../contexts/MarketplaceContext';
import { CartProvider } from '../contexts/CartContext';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <StackProvider app={stackClientApp}>
      <StackTheme>
        <AuthProvider>
          <WalletProvider>
            <MarketplaceProvider>
              <CartProvider>
                {children}
              </CartProvider>
            </MarketplaceProvider>
          </WalletProvider>
        </AuthProvider>
      </StackTheme>
    </StackProvider>
  );
}

