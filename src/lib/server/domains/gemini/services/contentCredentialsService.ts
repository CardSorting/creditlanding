/**
 * Content Credentials Service (C2PA Standard)
 * Implements Coalition for Content Provenance and Authenticity standard
 * Based on industry best practices from Adobe, NYT, Twitter, BBC
 */

import { prisma } from '../../../infrastructure/database/prisma';
import logger from '../../../shared/utils/logger';
import crypto from 'crypto';

/**
 * C2PA Content Credentials Interface
 */
export interface ContentCredential {
  // C2PA Standard Fields
  claim_generator: string; // Tool/platform that created credential
  claim_generator_info: Array<{
    name: string;
    version: string;
  }>;
  assertions: Array<{
    label: string; // e.g., "c2pa.actions", "c2pa.creator"
    data: any;
  }>;
  signature?: {
    algorithm: string;
    value: string;
  };
}

export interface CreatorAssertion {
  '@context': string[];
  '@type': string;
  name: string;
  identifier: string; // userId
  '@id': string; // Profile URL
}

export interface ActionAssertion {
  '@context': string[];
  '@type': string;
  action: string; // "created", "edited", "published"
  softwareAgent: string;
  when: string; // ISO 8601 timestamp
  parameters?: Record<string, any>;
}

export class ContentCredentialsService {
  /**
   * Generate C2PA Content Credentials for avatar
   */
  static async generateContentCredentials(
    avatarId: string,
    userId: string,
    metadata: {
      inputImageUrl?: string;
      stylePrompt?: string;
      outputImageUrl?: string;
      createdAt: Date;
    }
  ): Promise<ContentCredential> {
    const baseUrl = process.env.API_BASE_URL || 
                   process.env.FRONTEND_URL || 
                   'https://yourplatform.com';
    
    // Creator assertion (C2PA standard)
    const creatorAssertion: CreatorAssertion = {
      '@context': ['https://schema.org'],
      '@type': 'Person',
      name: userId, // Or fetch user name
      identifier: userId,
      '@id': `${baseUrl}/users/${userId}`,
    };
    
    // Action assertion (creation)
    const actionAssertion: ActionAssertion = {
      '@context': ['https://schema.org'],
      '@type': 'CreateAction',
      action: 'created',
      softwareAgent: 'AvatarForge Platform',
      when: metadata.createdAt.toISOString(),
      parameters: {
        stylePrompt: metadata.stylePrompt,
        inputImage: metadata.inputImageUrl,
      },
    };
    
    // Build C2PA manifest
    const credential: ContentCredential = {
      claim_generator: 'AvatarForge/1.0',
      claim_generator_info: [
        {
          name: 'AvatarForge',
          version: '1.0.0',
        },
      ],
      assertions: [
        {
          label: 'c2pa.creator',
          data: creatorAssertion,
        },
        {
          label: 'c2pa.actions',
          data: [actionAssertion],
        },
        {
          label: 'c2pa.thumbnail',
          data: {
            format: 'image/jpeg',
            identifier: metadata.outputImageUrl,
          },
        },
      ],
    };
    
    // Generate signature (simplified - in production use proper C2PA signing)
    const credentialHash = crypto
      .createHash('sha256')
      .update(JSON.stringify(credential))
      .digest('hex');
    
    credential.signature = {
      algorithm: 'sha256',
      value: credentialHash,
    };
    
    return credential;
  }
  
  /**
   * Verify Content Credentials
   */
  static async verifyContentCredentials(
    avatarId: string
  ): Promise<{
    valid: boolean;
    credential?: ContentCredential;
    errors?: string[];
  }> {
    const avatar = await prisma.avatarForgeRequest.findUnique({
      where: { id: avatarId },
      select: {
        // @ts-expect-error - Field exists after migration
        contentCredentials: true,
        // @ts-expect-error - Field exists after migration
        c2paManifestUrl: true,
      },
    });
    
    if (!avatar) {
      return { valid: false, errors: ['Avatar not found'] };
    }
    
    // @ts-expect-error - Field exists after migration
    const credential = avatar?.contentCredentials as ContentCredential | null;
    
    if (!credential) {
      return { valid: false, errors: ['No content credentials found'] };
    }
    
    // Verify signature
    if (credential.signature) {
      const credentialCopy = { ...credential };
      delete credentialCopy.signature;
      
      const hash = crypto
        .createHash('sha256')
        .update(JSON.stringify(credentialCopy))
        .digest('hex');
      
      if (hash !== credential.signature.value) {
        return {
          valid: false,
          credential,
          errors: ['Signature verification failed'],
        };
      }
    }
    
    return { valid: true, credential };
  }
  
  /**
   * Store Content Credentials
   */
  static async storeContentCredentials(
    avatarId: string,
    credential: ContentCredential
  ): Promise<void> {
    await prisma.avatarForgeRequest.update({
      where: { id: avatarId },
      data: {
        // @ts-expect-error - Field exists after migration
        contentCredentials: credential as any,
      },
    });
    
    logger.info('Content credentials stored', { avatarId });
  }
}

