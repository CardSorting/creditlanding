/**
 * Metadata Service (IPTC/EXIF Standards)
 * Embeds creator attribution directly in image files
 * Follows IPTC and EXIF metadata standards
 */

import { prisma } from '../../../infrastructure/database/prisma';
import logger from '../../../shared/utils/logger';
import sharp from 'sharp';

/**
 * IPTC/EXIF Metadata Interface
 */
export interface IPTCMetadata {
  creator?: string;
  copyright?: string;
  rightsUsageTerms?: string;
  source?: string;
  creatorURL?: string;
  copyrightURL?: string;
}

export class MetadataService {
  /**
   * Store IPTC/EXIF metadata in database
   * Stores creator attribution metadata following IPTC and EXIF standards
   * Metadata is stored in database for API access and can be embedded in images
   * when image processing is needed (requires sharp library)
   */
  static async storeMetadata(
    avatarId: string,
    metadata: IPTCMetadata & {
      licenseIdentifier?: string;
      sourceUrl?: string;
    }
  ): Promise<void> {
    await prisma.avatarForgeRequest.update({
      where: { id: avatarId },
      data: {
        // @ts-expect-error - Fields exist after running prisma generate
        creatorName: metadata.creator,
        // @ts-expect-error - Prisma client exposes this generated column
        copyrightNotice: metadata.copyright,
        // @ts-expect-error - Prisma client exposes this generated column
        rightsUsageTerms: metadata.rightsUsageTerms,
        // @ts-expect-error - Prisma client exposes this generated column
        sourceUrl: metadata.sourceUrl || metadata.source,
        // @ts-expect-error - Prisma client exposes this generated column
        licenseIdentifier: metadata.licenseIdentifier,
      } as any,
    });
    
    logger.info('Metadata stored', { avatarId });
  }
  
  /**
   * Retrieve IPTC/EXIF metadata from database
   * Returns stored metadata for an avatar following IPTC standards
   */
  static async getMetadata(avatarId: string): Promise<IPTCMetadata | null> {
    const avatar = await prisma.avatarForgeRequest.findUnique({
      where: { id: avatarId },
      select: {
        // @ts-expect-error - Fields exist after running prisma generate
        creatorName: true,
        // @ts-expect-error - Prisma client exposes this generated column
        copyrightNotice: true,
        // @ts-expect-error - Prisma client exposes this generated column
        rightsUsageTerms: true,
        // @ts-expect-error - Prisma client exposes this generated column
        sourceUrl: true,
        // @ts-expect-error - Prisma client exposes this generated column
        licenseIdentifier: true,
      } as any,
    });
    
    if (!avatar) return null;
    
    // @ts-expect-error - Type assertion needed until prisma generate is run
    const avatarWithMetadata = avatar as {
      creatorName?: string | null;
      copyrightNotice?: string | null;
      rightsUsageTerms?: string | null;
      sourceUrl?: string | null;
      licenseIdentifier?: string | null;
    };
    
    return {
      creator: avatarWithMetadata.creatorName || undefined,
      copyright: avatarWithMetadata.copyrightNotice || undefined,
      rightsUsageTerms: avatarWithMetadata.rightsUsageTerms || undefined,
      source: avatarWithMetadata.sourceUrl || undefined,
    };
  }
  
  /**
   * Embed IPTC/EXIF metadata directly into image file
   * Embeds creator attribution metadata into image buffer following IPTC standards
   * 
   * @param imageBuffer - Image buffer to embed metadata into
   * @param metadata - IPTC metadata to embed
   * @returns Image buffer with embedded metadata
   */
  static async embedMetadataInImage(
    imageBuffer: Buffer,
    metadata: IPTCMetadata
  ): Promise<Buffer> {
    try {
      // Embed IPTC metadata using sharp
      const image = sharp(imageBuffer);
      const metadataToEmbed: Record<string, string> = {};
      
      if (metadata.creator) {
        metadataToEmbed['Iptc.Creator'] = metadata.creator;
      }
      if (metadata.copyright) {
        metadataToEmbed['Iptc.CopyrightNotice'] = metadata.copyright;
      }
      if (metadata.rightsUsageTerms) {
        metadataToEmbed['Iptc.RightsUsageTerms'] = metadata.rightsUsageTerms;
      }
      if (metadata.source) {
        metadataToEmbed['Iptc.Source'] = metadata.source;
      }
      
      // Also embed EXIF metadata
      const exifData: Record<string, string> = {};
      if (metadata.creator) {
        exifData['Artist'] = metadata.creator;
      }
      if (metadata.copyright) {
        exifData['Copyright'] = metadata.copyright;
      }
      
      // Embed metadata using sharp's withMetadata
      // Note: Sharp's TypeScript definitions may not include all IPTC fields
      const outputBuffer = await image
        .withMetadata({
          // @ts-expect-error - Sharp supports IPTC but types may be incomplete
          iptc: metadataToEmbed,
          // @ts-expect-error - EXIF metadata embedding
          exif: exifData,
        } as any)
        .toBuffer();
      
      logger.info('Metadata embedded in image', {
        creator: metadata.creator,
        hasCopyright: !!metadata.copyright,
      });
      
      return outputBuffer;
    } catch (error: any) {
      logger.warn('Failed to embed metadata in image', {
        error: error.message,
        note: 'Metadata is still stored in database',
      });
      // Return original buffer if embedding fails
      return imageBuffer;
    }
  }
  
  /**
   * Extract metadata from an image file
   * Reads IPTC/EXIF metadata from image buffer or URL
   * 
   * @param imageUrl - URL of image to extract metadata from
   * @returns Extracted metadata or null if not available
   */
  static async extractMetadataFromImage(imageUrl: string): Promise<IPTCMetadata | null> {
    try {
      const response = await fetch(imageUrl);
      const buffer = Buffer.from(await response.arrayBuffer());
      const image = sharp(buffer);
      const metadata = await image.metadata();
      
      // Extract IPTC and EXIF metadata
      // @ts-expect-error - Sharp metadata types may not include all IPTC fields
      const iptc = metadata.iptc as Record<string, string> | undefined;
      // @ts-expect-error - EXIF metadata access
      const exif = metadata.exif as Record<string, string> | undefined;
      
      return {
        creator: iptc?.['Iptc.Creator'] || exif?.['Artist'] || undefined,
        copyright: iptc?.['Iptc.CopyrightNotice'] || exif?.['Copyright'] || undefined,
        rightsUsageTerms: iptc?.['Iptc.RightsUsageTerms'] || undefined,
        source: iptc?.['Iptc.Source'] || undefined,
      };
    } catch (error: any) {
      logger.warn('Failed to extract metadata from image', {
        imageUrl,
        error: error.message,
      });
      return null;
    }
  }
}
