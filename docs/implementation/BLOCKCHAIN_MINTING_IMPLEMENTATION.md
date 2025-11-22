# Blockchain Minting Implementation Guide

## Overview

This guide provides step-by-step implementation for optional blockchain minting of NFTs.

## Prerequisites

- Node.js 18+
- Web3 provider account (Alchemy, Infura, or QuickNode)
- MetaMask or wallet provider
- Smart contract deployed (or use factory)

## Step 1: Install Dependencies

```bash
npm install ethers@^6.0.0
npm install @alchemy/sdk
npm install wagmi viem @tanstack/react-query
npm install @web3modal/wagmi @web3modal/ethereum
```

## Step 2: Database Migration

Create migration file: `prisma/migrations/add_minting_fields/migration.sql`

```sql
-- Add minting fields to avatar_forge_requests
ALTER TABLE avatar_forge_requests
ADD COLUMN minting_status VARCHAR(20) DEFAULT 'unminted',
ADD COLUMN blockchain_network VARCHAR(20),
ADD COLUMN contract_address VARCHAR(42),
ADD COLUMN blockchain_token_id VARCHAR(78),
ADD COLUMN minting_transaction_hash VARCHAR(66),
ADD COLUMN minting_block_number INTEGER,
ADD COLUMN minted_at TIMESTAMPTZ(6),
ADD COLUMN minter_address VARCHAR(42),
ADD COLUMN metadata_ipfs_cid VARCHAR(255),
ADD COLUMN image_ipfs_cid VARCHAR(255);

-- Add minting fields to drop_ownership
ALTER TABLE drop_ownership
ADD COLUMN minting_status VARCHAR(20) DEFAULT 'unminted',
ADD COLUMN blockchain_network VARCHAR(20),
ADD COLUMN contract_address VARCHAR(42),
ADD COLUMN blockchain_token_id VARCHAR(78),
ADD COLUMN minting_transaction_hash VARCHAR(66),
ADD COLUMN minting_block_number INTEGER,
ADD COLUMN minted_at TIMESTAMPTZ(6),
ADD COLUMN minter_address VARCHAR(42),
ADD COLUMN metadata_ipfs_cid VARCHAR(255);

-- Create indexes
CREATE INDEX idx_avatar_minting_status ON avatar_forge_requests(minting_status);
CREATE INDEX idx_avatar_blockchain ON avatar_forge_requests(blockchain_network, blockchain_token_id);
CREATE INDEX idx_avatar_minter ON avatar_forge_requests(minter_address);

CREATE INDEX idx_drop_minting_status ON drop_ownership(minting_status);
CREATE INDEX idx_drop_blockchain ON drop_ownership(blockchain_network, blockchain_token_id);
CREATE INDEX idx_drop_minter ON drop_ownership(minter_address);
```

## Step 3: Smart Contract

### ERC-721 Contract (Simplified)

```solidity
// contracts/NFTCollection.sol
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract NFTCollection is ERC721URIStorage, Ownable, ReentrancyGuard {
    uint256 private _tokenIdCounter;
    string private _baseTokenURI;
    address public minter; // Authorized minter address
    
    mapping(uint256 => string) private _tokenURIs;
    
    event TokenMinted(address indexed to, uint256 indexed tokenId, string tokenURI);
    
    constructor(
        string memory name,
        string memory symbol,
        address _minter
    ) ERC721(name, symbol) Ownable(msg.sender) {
        minter = _minter;
        _tokenIdCounter = 1;
    }
    
    function mint(address to, string memory tokenURI) 
        external 
        nonReentrant 
        returns (uint256) 
    {
        require(msg.sender == minter, "Only minter can mint");
        require(to != address(0), "Cannot mint to zero address");
        
        uint256 tokenId = _tokenIdCounter;
        _tokenIdCounter++;
        
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, tokenURI);
        
        emit TokenMinted(to, tokenId, tokenURI);
        
        return tokenId;
    }
    
    function batchMint(address to, string[] memory tokenURIs) 
        external 
        nonReentrant 
        returns (uint256[] memory) 
    {
        require(msg.sender == minter, "Only minter can mint");
        require(to != address(0), "Cannot mint to zero address");
        
        uint256[] memory tokenIds = new uint256[](tokenURIs.length);
        
        for (uint256 i = 0; i < tokenURIs.length; i++) {
            uint256 tokenId = _tokenIdCounter;
            _tokenIdCounter++;
            
            _safeMint(to, tokenId);
            _setTokenURI(tokenId, tokenURIs[i]);
            
            tokenIds[i] = tokenId;
            emit TokenMinted(to, tokenId, tokenURIs[i]);
        }
        
        return tokenIds;
    }
    
    function setMinter(address _minter) external onlyOwner {
        minter = _minter;
    }
    
    function _baseURI() internal view override returns (string memory) {
        return _baseTokenURI;
    }
    
    function setBaseURI(string memory baseURI) external onlyOwner {
        _baseTokenURI = baseURI;
    }
}
```

## Step 4: Backend Blockchain Service

### File: `server/src/infrastructure/blockchain/blockchainService.ts`

```typescript
import { ethers } from 'ethers';
import logger from '../../shared/utils/logger';
import config from '../../config';

export interface MintingResult {
  transactionHash: string;
  tokenId: string;
  blockNumber: number;
  status: 'pending' | 'confirmed';
}

export interface GasEstimate {
  gasLimit: bigint;
  gasPrice: bigint;
  estimatedCost: string; // in ETH
}

export class BlockchainService {
  private static providers: Map<string, ethers.JsonRpcProvider> = new Map();
  private static signers: Map<string, ethers.Wallet> = new Map();

  static async initialize() {
    const networks = config.blockchain?.networks || {};
    
    for (const [network, networkConfig] of Object.entries(networks)) {
      if (networkConfig.rpcUrl) {
        const provider = new ethers.JsonRpcProvider(networkConfig.rpcUrl);
        this.providers.set(network, provider);
        
        if (networkConfig.privateKey) {
          const signer = new ethers.Wallet(networkConfig.privateKey, provider);
          this.signers.set(network, signer);
        }
      }
    }
    
    logger.info('Blockchain service initialized', {
      networks: Array.from(this.providers.keys()),
    });
  }

  static getProvider(network: string): ethers.JsonRpcProvider {
    const provider = this.providers.get(network);
    if (!provider) {
      throw new Error(`Provider not found for network: ${network}`);
    }
    return provider;
  }

  static getSigner(network: string): ethers.Wallet {
    const signer = this.signers.get(network);
    if (!signer) {
      throw new Error(`Signer not found for network: ${network}`);
    }
    return signer;
  }

  /**
   * Estimate gas for minting
   */
  static async estimateGasForMint(
    network: string,
    contractAddress: string,
    to: string,
    tokenURI: string
  ): Promise<GasEstimate> {
    const provider = this.getProvider(network);
    const contract = new ethers.Contract(
      contractAddress,
      [
        'function mint(address to, string memory tokenURI) external returns (uint256)',
      ],
      provider
    );

    const gasLimit = await contract.mint.estimateGas(to, tokenURI);
    const feeData = await provider.getFeeData();
    const gasPrice = feeData.gasPrice || BigInt(0);

    const estimatedCost = ethers.formatEther(gasLimit * gasPrice);

    return {
      gasLimit,
      gasPrice,
      estimatedCost,
    };
  }

  /**
   * Mint NFT using platform wallet (gasless minting)
   */
  static async mintNFT(
    network: string,
    contractAddress: string,
    to: string,
    tokenURI: string
  ): Promise<MintingResult> {
    const signer = this.getSigner(network);
    const contract = new ethers.Contract(
      contractAddress,
      [
        'function mint(address to, string memory tokenURI) external returns (uint256)',
        'event TokenMinted(address indexed to, uint256 indexed tokenId, string tokenURI)',
      ],
      signer
    );

    try {
      const tx = await contract.mint(to, tokenURI);
      logger.info('Minting transaction submitted', {
        network,
        contractAddress,
        to,
        transactionHash: tx.hash,
      });

      const receipt = await tx.wait();
      
      // Parse event to get token ID
      const event = receipt.logs.find((log: any) => {
        try {
          const parsed = contract.interface.parseLog(log);
          return parsed?.name === 'TokenMinted';
        } catch {
          return false;
        }
      });

      let tokenId = '0';
      if (event) {
        const parsed = contract.interface.parseLog(event);
        tokenId = parsed?.args[1].toString() || '0';
      }

      return {
        transactionHash: receipt.hash,
        tokenId,
        blockNumber: receipt.blockNumber,
        status: 'confirmed',
      };
    } catch (error: any) {
      logger.error('Minting failed', {
        network,
        contractAddress,
        to,
        error: error.message,
      });
      throw error;
    }
  }

  /**
   * Get transaction status
   */
  static async getTransactionStatus(
    network: string,
    transactionHash: string
  ): Promise<{
    status: 'pending' | 'confirmed' | 'failed';
    blockNumber?: number;
    confirmations: number;
  }> {
    const provider = this.getProvider(network);
    const receipt = await provider.getTransactionReceipt(transactionHash);

    if (!receipt) {
      return {
        status: 'pending',
        confirmations: 0,
      };
    }

    if (receipt.status === 0) {
      return {
        status: 'failed',
        blockNumber: receipt.blockNumber,
        confirmations: receipt.confirmations,
      };
    }

    return {
      status: 'confirmed',
      blockNumber: receipt.blockNumber,
      confirmations: receipt.confirmations,
    };
  }

  /**
   * Verify NFT ownership on blockchain
   */
  static async verifyOwnership(
    network: string,
    contractAddress: string,
    tokenId: string,
    ownerAddress: string
  ): Promise<boolean> {
    const provider = this.getProvider(network);
    const contract = new ethers.Contract(
      contractAddress,
      [
        'function ownerOf(uint256 tokenId) external view returns (address)',
      ],
      provider
    );

    try {
      const owner = await contract.ownerOf(tokenId);
      return owner.toLowerCase() === ownerAddress.toLowerCase();
    } catch {
      return false;
    }
  }
}
```

## Step 5: Minting Service

### File: `server/src/domains/nft/services/mintingService.ts`

```typescript
import { BlockchainService } from '../../../infrastructure/blockchain/blockchainService';
import { IPFSService } from '../../../infrastructure/storage/ipfsService';
import { NFTMetadataService } from '../../gemini/services/nftMetadataService';
import { prisma } from '../../../infrastructure/database/prisma';
import { NotFoundError, BadRequestError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';

export type MintingStatus = 'unminted' | 'pending' | 'minted' | 'failed';
export type BlockchainNetwork = 'ethereum' | 'polygon' | 'arbitrum' | 'base';

export interface MintingOptions {
  network: BlockchainNetwork;
  userWalletAddress: string;
  contractAddress: string;
  gasless?: boolean; // Platform pays gas
}

export class MintingService {
  /**
   * Mint avatar to blockchain
   */
  static async mintAvatar(
    avatarId: string,
    options: MintingOptions
  ): Promise<{
    transactionHash: string;
    tokenId: string;
    status: MintingStatus;
  }> {
    // 1. Fetch avatar
    const avatar = await prisma.avatarForgeRequest.findUnique({
      where: { id: avatarId },
    });

    if (!avatar) {
      throw new NotFoundError(`Avatar ${avatarId} not found`);
    }

    if (avatar.status !== 'completed' || !avatar.outputImageUrl) {
      throw new BadRequestError('Avatar must be completed to mint');
    }

    if (avatar.mintingStatus === 'minted') {
      throw new BadRequestError('Avatar already minted');
    }

    if (avatar.mintingStatus === 'pending') {
      throw new BadRequestError('Minting already in progress');
    }

    // 2. Upload to IPFS if not already done
    let metadataIpfsCid = avatar.metadataIpfsCid;
    let imageIpfsCid = avatar.imageIpfsCid;

    if (!metadataIpfsCid || !imageIpfsCid) {
      // Generate metadata
      const baseUrl = process.env.API_BASE_URL || 'https://yourplatform.com';
      const metadata = await NFTMetadataService.generateERC721Metadata(
        avatarId,
        'opensea',
        baseUrl
      );

      // Upload metadata to IPFS
      const metadataResult = await IPFSService.uploadMetadata(metadata);
      metadataIpfsCid = metadataResult.cid;

      // Upload image to IPFS
      const imageResponse = await fetch(avatar.outputImageUrl);
      const imageBuffer = Buffer.from(await imageResponse.arrayBuffer());
      const imageResult = await IPFSService.uploadImage(imageBuffer, `${avatarId}.png`);
      imageIpfsCid = imageResult.cid;

      // Update database
      await prisma.avatarForgeRequest.update({
        where: { id: avatarId },
        data: {
          metadataIpfsCid,
          imageIpfsCid,
        },
      });
    }

    // 3. Create token URI (IPFS)
    const tokenURI = `ipfs://${metadataIpfsCid}`;

    // 4. Mint to blockchain
    let mintingResult;
    if (options.gasless) {
      // Platform pays gas
      mintingResult = await BlockchainService.mintNFT(
        options.network,
        options.contractAddress,
        options.userWalletAddress,
        tokenURI
      );
    } else {
      // User pays gas (transaction signed by user's wallet)
      // This would be handled on frontend with MetaMask
      throw new BadRequestError('User-paid minting not yet implemented');
    }

    // 5. Update database
    await prisma.avatarForgeRequest.update({
      where: { id: avatarId },
      data: {
        mintingStatus: 'minted',
        blockchainNetwork: options.network,
        contractAddress: options.contractAddress,
        blockchainTokenId: mintingResult.tokenId,
        mintingTransactionHash: mintingResult.transactionHash,
        mintingBlockNumber: mintingResult.blockNumber,
        mintedAt: new Date(),
        minterAddress: options.userWalletAddress,
        metadataIpfsCid,
        imageIpfsCid,
      },
    });

    logger.info('Avatar minted successfully', {
      avatarId,
      network: options.network,
      tokenId: mintingResult.tokenId,
      transactionHash: mintingResult.transactionHash,
    });

    return {
      transactionHash: mintingResult.transactionHash,
      tokenId: mintingResult.tokenId,
      status: 'minted' as MintingStatus,
    };
  }

  /**
   * Get minting status
   */
  static async getMintingStatus(avatarId: string) {
    const avatar = await prisma.avatarForgeRequest.findUnique({
      where: { id: avatarId },
      select: {
        id: true,
        mintingStatus: true,
        blockchainNetwork: true,
        contractAddress: true,
        blockchainTokenId: true,
        mintingTransactionHash: true,
        mintingBlockNumber: true,
        mintedAt: true,
        minterAddress: true,
      },
    });

    if (!avatar) {
      throw new NotFoundError(`Avatar ${avatarId} not found`);
    }

    return avatar;
  }

  /**
   * Estimate gas for minting
   */
  static async estimateGas(
    avatarId: string,
    network: BlockchainNetwork,
    contractAddress: string,
    userWalletAddress: string
  ) {
    const avatar = await prisma.avatarForgeRequest.findUnique({
      where: { id: avatarId },
    });

    if (!avatar) {
      throw new NotFoundError(`Avatar ${avatarId} not found`);
    }

    // Ensure IPFS CIDs exist
    let metadataIpfsCid = avatar.metadataIpfsCid;
    if (!metadataIpfsCid) {
      const baseUrl = process.env.API_BASE_URL || 'https://yourplatform.com';
      const metadata = await NFTMetadataService.generateERC721Metadata(
        avatarId,
        'opensea',
        baseUrl
      );
      const result = await IPFSService.uploadMetadata(metadata);
      metadataIpfsCid = result.cid;
    }

    const tokenURI = `ipfs://${metadataIpfsCid}`;

    return await BlockchainService.estimateGasForMint(
      network,
      contractAddress,
      userWalletAddress,
      tokenURI
    );
  }
}
```

## Step 6: Configuration

### File: `server/src/config/index.ts` additions

```typescript
blockchain: {
  networks: {
    ethereum: {
      rpcUrl: process.env.ETHEREUM_RPC_URL,
      privateKey: process.env.ETHEREUM_PRIVATE_KEY, // Platform wallet
      contractAddress: process.env.ETHEREUM_CONTRACT_ADDRESS,
      chainId: 1,
    },
    polygon: {
      rpcUrl: process.env.POLYGON_RPC_URL,
      privateKey: process.env.POLYGON_PRIVATE_KEY,
      contractAddress: process.env.POLYGON_CONTRACT_ADDRESS,
      chainId: 137,
    },
    arbitrum: {
      rpcUrl: process.env.ARBITRUM_RPC_URL,
      privateKey: process.env.ARBITRUM_PRIVATE_KEY,
      contractAddress: process.env.ARBITRUM_CONTRACT_ADDRESS,
      chainId: 42161,
    },
  },
  gaslessMinting: {
    enabled: process.env.GASLESS_MINTING_ENABLED === 'true',
    maxGasPrice: process.env.MAX_GAS_PRICE || '100', // gwei
  },
},
```

## Step 7: API Endpoints

### File: `server/src/domains/nft/controllers/mintingController.ts`

```typescript
import { Request, Response } from 'express';
import { MintingService } from '../services/mintingService';
import { ApiResponseHelper } from '../../../shared/utils/response';
import { asyncHandler } from '../../../shared/middleware/errorHandler';
import { BadRequestError, UnauthorizedError } from '../../../shared/errors';

export class MintingController {
  /**
   * POST /api/v1/nft/mint/avatar/:avatarId
   * Mint avatar to blockchain
   */
  static mintAvatar = asyncHandler(async (req: Request, res: Response) => {
    const { avatarId } = req.params;
    const { network, userWalletAddress, contractAddress, gasless } = req.body;

    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    // Verify user owns the avatar
    const avatar = await prisma.avatarForgeRequest.findUnique({
      where: { id: avatarId },
    });

    if (!avatar || avatar.userId !== req.user.id) {
      throw new BadRequestError('Avatar not found or not owned by user');
    }

    const result = await MintingService.mintAvatar(avatarId, {
      network,
      userWalletAddress,
      contractAddress,
      gasless: gasless || false,
    });

    ApiResponseHelper.success(res, result, 'Avatar minted successfully');
  });

  /**
   * GET /api/v1/nft/minting-status/:id
   * Get minting status
   */
  static getMintingStatus = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const status = await MintingService.getMintingStatus(id);
    ApiResponseHelper.success(res, status, 'Minting status retrieved');
  });

  /**
   * GET /api/v1/nft/gas-estimate/:id
   * Estimate gas for minting
   */
  static estimateGas = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { network, contractAddress, userWalletAddress } = req.query;

    const estimate = await MintingService.estimateGas(
      id,
      network as string,
      contractAddress as string,
      userWalletAddress as string
    );

    ApiResponseHelper.success(res, estimate, 'Gas estimate retrieved');
  });
}
```

## Next Steps

1. Deploy smart contract to testnet (Polygon Mumbai)
2. Set up Web3 provider (Alchemy/Infura)
3. Configure environment variables
4. Test minting flow
5. Build frontend UI
6. Deploy to mainnet

