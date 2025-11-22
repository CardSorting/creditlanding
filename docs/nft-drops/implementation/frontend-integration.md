# Frontend Integration Guide

## Overview

This guide covers frontend integration for NFT-style drops and blockchain minting.

## Components

### 1. Wallet Connection

**File**: `src/contexts/WalletContext.tsx`

```typescript
import { createConfig, WagmiProvider } from 'wagmi'
import { MetaMaskConnector } from 'wagmi/connectors/metaMask'

const config = createConfig({
  chains: [polygon, mainnet],
  connectors: [new MetaMaskConnector()],
})

export const WalletProvider = ({ children }) => {
  return <WagmiProvider config={config}>{children}</WagmiProvider>
}
```

### 2. Minting Button

**File**: `src/components/nft/MintButton.tsx`

Features:
- Shows minting status
- Connects wallet if needed
- Estimates gas
- Handles minting flow
- Shows transaction status

### 3. Minting Modal

**File**: `src/components/nft/MintingModal.tsx`

Features:
- Gas estimation display
- Network selection
- Transaction status
- Success/error handling
- Block explorer link

### 4. Status Badge

**File**: `src/components/nft/MintingStatusBadge.tsx`

Shows:
- Unminted (default)
- Pending (minting)
- Minted (success)
- Failed (error)

## Integration Points

### Avatar Detail Page

Add minting functionality to `AvatarDetail.tsx`:
- Mint button
- Status badge
- Blockchain info (if minted)

### Token Detail Page

Add minting functionality to `TokenDetail.tsx`:
- Mint button
- Status badge
- Blockchain info (if minted)

## User Flow

1. User views NFT
2. Sees "Mint to Blockchain" button
3. Clicks button
4. Wallet connection prompt
5. Gas estimation shown
6. User confirms
7. Transaction submitted
8. Status updates
9. Success message

## Error Handling

- Wallet not connected
- Wrong network
- Insufficient funds
- Transaction failed
- Network errors

## Best Practices

- Clear user guidance
- Show gas costs upfront
- Provide transaction links
- Handle all error cases
- Mobile-friendly UI

