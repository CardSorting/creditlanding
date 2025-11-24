/**
 * Attribution Service
 * Manages creator attribution following industry standards:
 * - C2PA Content Credentials
 * - IPTC/EXIF Metadata
 * - CRediT Contributor Roles
 * - Creative Commons Attribution
 */

import { prisma } from '../../../infrastructure/database/prisma';
import { ContentCredentialsService } from './contentCredentialsService';
import { MetadataService } from './metadataService';
import logger from '../../../shared/utils/logger';

/**
 * CRediT Contributor Role Types
 */
export type ContributorRole =
  | 'creator' // Original creator
  | 'designer' // Design contribution
  | 'editor' // Editing/modification
  | 'collaborator' // Collaborative work
  | 'inspiration' // Inspired by
  | 'remix' // Remix/derivative
  | 'curator'; // Curated/selected

export interface Contributor {
  userId: string;
  role: ContributorRole;
  contribution: string; // Description of contribution
  percentage?: number; // Contribution percentage (for royalties)
}

export interface AttributionData {
  originalCreatorId: string;
  originalAvatarId?: string;
  attributionType: 'original' | 'derivative' | 'remix' | 'collaboration';
  contributors?: Contributor[];
  licenseIdentifier?: string;
  copyrightNotice?: string;
  sourceUrl?: string;
}

export class AttributionService {
  /**
   * Set comprehensive attribution
   */
  static async setAttribution(
    avatarId: string,
    attribution: AttributionData
  ): Promise<void> {
    const avatar = await prisma.avatarForgeRequest.findUnique({
      where: { id: avatarId },
      select: {
        userId: true,
        outputImageUrl: true,
        createdAt: true,
        inputImageUrl: true,
        stylePrompt: true,
      },
    });
    
    if (!avatar) {
      throw new Error('Avatar not found');
    }
    
    // Update database
    await prisma.avatarForgeRequest.update({
      where: { id: avatarId },
      data: {
        // @ts-expect-error - Fields exist after running prisma generate
        originalCreatorId: attribution.originalCreatorId,
        // @ts-expect-error - Prisma client exposes this generated column
        originalAvatarId: attribution.originalAvatarId,
        // @ts-expect-error - Prisma client exposes this generated column
        attributionType: attribution.attributionType,
        // @ts-expect-error - Prisma client exposes this generated column
        contributorRoles: attribution.contributors as any,
        // @ts-expect-error - Prisma client exposes this generated column
        licenseIdentifier: attribution.licenseIdentifier,
        // @ts-expect-error - Prisma client exposes this generated column
        copyrightNotice: attribution.copyrightNotice,
        // @ts-expect-error - Prisma client exposes this generated column
        sourceUrl: attribution.sourceUrl,
        // @ts-expect-error - Prisma client exposes this generated column
        attributionVerifiedAt: new Date(),
        // @ts-expect-error - Prisma client exposes this generated column
        attributionVerificationMethod: 'manual',
      } as any,
    });
    
    // Generate Content Credentials (C2PA)
    try {
      const credential = await ContentCredentialsService.generateContentCredentials(
        avatarId,
        attribution.originalCreatorId,
        {
          inputImageUrl: avatar.inputImageUrl,
          stylePrompt: avatar.stylePrompt,
          outputImageUrl: avatar.outputImageUrl || undefined,
          createdAt: avatar.createdAt,
        }
      );
      
      await ContentCredentialsService.storeContentCredentials(avatarId, credential);
    } catch (error: any) {
      logger.warn('Failed to generate content credentials', {
        avatarId,
        error: error.message,
      });
    }
    
    // Store IPTC metadata
    try {
      await MetadataService.storeMetadata(avatarId, {
        creator: attribution.originalCreatorId,
        copyright: attribution.copyrightNotice || `© ${attribution.originalCreatorId}`,
        rightsUsageTerms: attribution.licenseIdentifier || 'All Rights Reserved',
        source: attribution.sourceUrl || avatar.outputImageUrl || undefined,
        licenseIdentifier: attribution.licenseIdentifier,
        sourceUrl: attribution.sourceUrl,
      });
    } catch (error: any) {
      logger.warn('Failed to store metadata', {
        avatarId,
        error: error.message,
      });
    }
    
    logger.info('Attribution set', {
      avatarId,
      originalCreatorId: attribution.originalCreatorId,
      attributionType: attribution.attributionType,
    });
  }
  
  /**
   * Get comprehensive attribution information
   */
  static async getAttribution(avatarId: string): Promise<{
    isOriginal: boolean;
    attribution: AttributionData | null;
    contentCredentials: any;
    provenanceChain: Array<{
      avatarId: string;
      userId: string;
      createdAt: Date;
      action: string;
    }>;
  } | null> {
    const avatar = await prisma.avatarForgeRequest.findUnique({
      where: { id: avatarId },
      select: {
        id: true,
        userId: true,
        createdAt: true,
        // @ts-expect-error - Fields exist after running prisma generate
        originalCreatorId: true,
        // @ts-expect-error - Prisma client exposes this generated column
        originalAvatarId: true,
        // @ts-expect-error - Prisma client exposes this generated column
        attributionType: true,
        // @ts-expect-error - Prisma client exposes this generated column
        contributorRoles: true,
        // @ts-expect-error - Prisma client exposes this generated column
        licenseIdentifier: true,
        // @ts-expect-error - Prisma client exposes this generated column
        copyrightNotice: true,
        // @ts-expect-error - Prisma client exposes this generated column
        sourceUrl: true,
        // @ts-expect-error - Prisma client exposes this generated column
        contentCredentials: true,
        // @ts-expect-error - Prisma client exposes this generated column
        provenanceChain: true,
      } as any,
    });
    
    if (!avatar) return null;
    
    // @ts-expect-error - Type assertion needed until prisma generate is run
    const avatarWithAttribution = avatar as {
      id: string;
      userId: string;
      createdAt: Date;
      originalCreatorId?: string | null;
      originalAvatarId?: string | null;
      attributionType?: string | null;
      contributorRoles?: any;
      licenseIdentifier?: string | null;
      copyrightNotice?: string | null;
      sourceUrl?: string | null;
      contentCredentials?: any;
      provenanceChain?: any;
    };
    
    const isOriginal = !avatarWithAttribution.originalCreatorId;
    
    // Build provenance chain
    const provenanceChain: Array<{
      avatarId: string;
      userId: string;
      createdAt: Date;
      action: string;
    }> = [];
    
    let currentId: string | null = avatarId;
    const visited = new Set<string>();
    
    while (currentId && !visited.has(currentId)) {
      visited.add(currentId);
      
      const currentResult = await prisma.avatarForgeRequest.findUnique({
        where: { id: currentId },
        select: {
          id: true,
          userId: true,
          createdAt: true,
          // @ts-expect-error - Field exists after running prisma generate
          originalAvatarId: true,
        } as any,
      });
      
      if (!currentResult) break;
      
      // Type assertion for fields that exist after migration
      // Convert through unknown first to avoid type overlap issues
      const current = currentResult as unknown as {
        id: string;
        userId: string;
        createdAt: Date;
        originalAvatarId?: string | null;
      };
      
      provenanceChain.push({
        avatarId: current.id,
        userId: current.userId,
        createdAt: current.createdAt,
        action: current.id === avatarId ? 'current' : 'original',
      });
      
      currentId = current.originalAvatarId || null;
    }
    
    return {
      isOriginal,
      attribution: avatarWithAttribution.originalCreatorId
        ? {
            originalCreatorId: avatarWithAttribution.originalCreatorId,
            originalAvatarId: avatarWithAttribution.originalAvatarId || undefined,
            attributionType: (avatarWithAttribution.attributionType as any) || 'original',
            contributors: (avatarWithAttribution.contributorRoles as Contributor[]) || [],
            licenseIdentifier: avatarWithAttribution.licenseIdentifier || undefined,
            copyrightNotice: avatarWithAttribution.copyrightNotice || undefined,
            sourceUrl: avatarWithAttribution.sourceUrl || undefined,
          }
        : null,
      contentCredentials: avatarWithAttribution.contentCredentials,
      provenanceChain,
    };
  }
  
  /**
   * Get original creator information (simplified)
   */
  static async getOriginalCreator(avatarId: string): Promise<{
    isOriginal: boolean;
    originalCreatorId?: string;
    originalAvatarId?: string;
    originalCreatedAt?: Date;
  } | null> {
    const avatar = await prisma.avatarForgeRequest.findUnique({
      where: { id: avatarId },
      select: {
        id: true,
        userId: true,
        createdAt: true,
        // @ts-expect-error - Fields exist after running prisma generate
        originalCreatorId: true,
        // @ts-expect-error - Prisma client exposes this generated column
        originalAvatarId: true,
      } as any,
    });
    
    if (!avatar) return null;
    
    // @ts-expect-error - Type assertion needed until prisma generate is run
    const avatarWithAttribution = avatar as {
      id: string;
      userId: string;
      createdAt: Date;
      originalCreatorId?: string | null;
      originalAvatarId?: string | null;
    };
    
    // If no original creator set, this user is the original creator
    if (!avatarWithAttribution.originalCreatorId) {
      return {
        isOriginal: true,
      };
    }
    
    // Get original avatar details if available
    let originalCreatedAt: Date | undefined;
    if (avatarWithAttribution.originalAvatarId) {
      const originalAvatar = await prisma.avatarForgeRequest.findUnique({
        where: { id: avatarWithAttribution.originalAvatarId },
        select: { createdAt: true },
      });
      originalCreatedAt = originalAvatar?.createdAt;
    }
    
    return {
      isOriginal: false,
      originalCreatorId: avatarWithAttribution.originalCreatorId || undefined,
      originalAvatarId: avatarWithAttribution.originalAvatarId || undefined,
      originalCreatedAt,
    };
  }
  
  /**
   * Generate Creative Commons attribution text (TASL format)
   */
  static generateCCAttribution(attribution: AttributionData): string {
    const parts: string[] = [];
    
    // Title
    parts.push(`Avatar Design`);
    
    // Author
    parts.push(`by ${attribution.originalCreatorId}`);
    
    // Source
    if (attribution.sourceUrl) {
      parts.push(`from ${attribution.sourceUrl}`);
    }
    
    // License
    if (attribution.licenseIdentifier) {
      parts.push(`licensed under ${attribution.licenseIdentifier}`);
    }
    
    return parts.join(' - ');
  }
  
  /**
   * Auto-generate attribution for new avatar (if based on existing input)
   */
  static async autoDetectAttribution(
    avatarId: string,
    userId: string,
    inputImageUrl: string
  ): Promise<void> {
    try {
      // Find earliest avatar with same input image by different user
      const original = await prisma.avatarForgeRequest.findFirst({
        where: {
          inputImageUrl,
          userId: { not: userId },
          status: 'completed',
          deletedAt: null,
        },
        orderBy: {
          createdAt: 'asc', // Get earliest
        },
        select: {
          id: true,
          userId: true,
        },
      });
      
      if (original) {
        // Suggest attribution (don't auto-set, just log for manual review)
        logger.info('Attribution suggestion detected', {
          avatarId,
          suggestedOriginalCreatorId: original.userId,
          suggestedOriginalAvatarId: original.id,
        });
        
        // Could notify user via UI or set as pending attribution
      }
    } catch (error: any) {
      logger.warn('Failed to auto-detect attribution', {
        avatarId,
        error: error.message,
      });
    }
  }
}
