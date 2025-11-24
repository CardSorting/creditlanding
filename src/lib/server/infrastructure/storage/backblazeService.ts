import crypto from 'crypto';
import { config } from '../config';
import logger from '../../shared/utils/logger';
import { BadRequestError, InternalServerError } from '../../shared/errors';

interface BackblazeAuthContext {
  apiUrl: string;
  authorizationToken: string;
  downloadUrl: string;
  expiresAt: number;
}

interface UploadOptions {
  userId?: string;
  designSetId?: string;
  variantType?: string;
  avatarForgeType?: 'input' | 'output'; // For avatar forge requests
}

interface UploadResult {
  url: string;
  fileId: string;
  fileName: string;
}

export class BackblazeService {
  private static authContext: BackblazeAuthContext | null = null;

  private static ensureEnabled(): void {
    if (!config.storage.backblaze.enabled) {
      throw new InternalServerError('Backblaze storage is not configured');
    }
  }

  private static async authorize(): Promise<BackblazeAuthContext> {
    this.ensureEnabled();

    const now = Date.now();
    if (this.authContext && this.authContext.expiresAt > now) {
      return this.authContext;
    }

    const { keyId, applicationKey } = config.storage.backblaze;
    if (!keyId || !applicationKey) {
      throw new InternalServerError('Backblaze credentials are missing');
    }

    const authHeader = Buffer.from(`${keyId}:${applicationKey}`).toString('base64');
    const response = await fetch('https://api.backblazeb2.com/b2api/v2/b2_authorize_account', {
      method: 'GET',
      headers: {
        Authorization: `Basic ${authHeader}`,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      logger.error('Backblaze authorization failed', { status: response.status, errorText });
      throw new InternalServerError('Failed to authorize with Backblaze');
    }

    const data = (await response.json()) as {
      apiUrl: string;
      authorizationToken: string;
      downloadUrl: string;
    };

    const expiresAt = now + 1000 * 60 * 60 * 23; // Refresh token every ~23 hours

    this.authContext = {
      apiUrl: data.apiUrl,
      authorizationToken: data.authorizationToken,
      downloadUrl: config.storage.backblaze.downloadUrl || data.downloadUrl,
      expiresAt,
    };

    logger.info('Authorized with Backblaze B2');
    return this.authContext;
  }

  private static async getUploadUrl(): Promise<{ uploadUrl: string; uploadAuthToken: string }> {
    const auth = await this.authorize();

    const response = await fetch(`${auth.apiUrl}/b2api/v2/b2_get_upload_url`, {
      method: 'POST',
      headers: {
        Authorization: auth.authorizationToken,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ bucketId: config.storage.backblaze.bucketId }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      logger.error('Failed to get Backblaze upload URL', { status: response.status, errorText });
      throw new InternalServerError('Failed to get Backblaze upload URL');
    }

    const data = (await response.json()) as { uploadUrl: string; authorizationToken: string };
    return { uploadUrl: data.uploadUrl, uploadAuthToken: data.authorizationToken };
  }

  private static parseDataUrl(dataUrl: string): { mimeType: string; base64Data: string; extension: string } {
    const match = dataUrl.match(/^data:(image\/[\w.+-]+);base64,(.+)$/);
    if (!match) {
      throw new BadRequestError('Image must be a valid base64 data URL');
    }

    const mimeType = match[1];
    const base64Data = match[2];
    const extension = this.getExtensionFromMimeType(mimeType);

    return { mimeType, base64Data, extension };
  }

  private static getExtensionFromMimeType(mimeType: string): string {
    switch (mimeType) {
      case 'image/png':
        return 'png';
      case 'image/jpeg':
      case 'image/jpg':
        return 'jpg';
      case 'image/gif':
        return 'gif';
      case 'image/webp':
        return 'webp';
      default:
        return 'bin';
    }
  }

  private static buildFileName(extension: string, options?: UploadOptions): string {
    const parts: string[] = [];
    
    // Avatar forge requests get their own folder structure
    if (options?.avatarForgeType) {
      parts.push('avatar-forge');
      if (options?.userId) {
        parts.push(`user-${options.userId}`);
      }
      parts.push(options.avatarForgeType); // 'input' or 'output'
    } else {
      // Regular design uploads
      parts.push('designs');
      if (options?.userId) {
        parts.push(`user-${options.userId}`);
      }
      if (options?.designSetId) {
        parts.push(`set-${options.designSetId}`);
      }
      if (options?.variantType) {
        parts.push(`variant-${options.variantType}`);
      }
    }

    const safePrefix = parts.join('/');
    return `${safePrefix}/${Date.now()}-${crypto.randomUUID()}.${extension}`;
  }

  static async uploadImageFromDataUrl(dataUrl: string, options?: UploadOptions): Promise<UploadResult> {
    this.ensureEnabled();

    const { mimeType, base64Data, extension } = this.parseDataUrl(dataUrl);
    const buffer = Buffer.from(base64Data, 'base64');
    const sha1 = crypto.createHash('sha1').update(buffer).digest('hex');
    const fileName = this.buildFileName(extension, options);

    const { uploadUrl, uploadAuthToken } = await this.getUploadUrl();

    const response = await fetch(uploadUrl, {
      method: 'POST',
      headers: {
        Authorization: uploadAuthToken,
        'X-Bz-File-Name': encodeURI(fileName),
        'Content-Type': mimeType,
        'X-Bz-Content-Sha1': sha1,
      },
      body: buffer,
    });

    if (!response.ok) {
      const errorText = await response.text();
      logger.error('Backblaze upload failed', { status: response.status, errorText });
      throw new InternalServerError('Failed to upload image to storage');
    }

    const data = (await response.json()) as { fileId: string; fileName: string };
    const downloadBase = this.authContext?.downloadUrl || '';

    const url = `${downloadBase}/file/${config.storage.backblaze.bucketName}/${data.fileName}`;

    logger.info('Image uploaded to Backblaze', {
      fileId: data.fileId,
      fileName,
      size: buffer.length,
      mimeType,
    });

    return {
      url,
      fileId: data.fileId,
      fileName: data.fileName,
    };
  }

  static async deleteFileVersion(fileId?: string, fileName?: string): Promise<void> {
    if (!config.storage.backblaze.enabled) {
      return;
    }

    if (!fileId || !fileName) {
      logger.warn('Backblaze delete skipped due to missing identifiers', { fileId, fileName });
      return;
    }

    const auth = await this.authorize();

    const response = await fetch(`${auth.apiUrl}/b2api/v2/b2_delete_file_version`, {
      method: 'POST',
      headers: {
        Authorization: auth.authorizationToken,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ fileId, fileName }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      logger.error('Failed to delete Backblaze file version', {
        status: response.status,
        errorText,
        fileId,
        fileName,
      });
      return;
    }

    logger.info('Backblaze file deleted', { fileId, fileName });
  }

  static extractFileNameFromUrl(url?: string | null): string | null {
    if (!url || !config.storage.backblaze.bucketName) {
      return null;
    }

    const pattern = new RegExp(`/file/${config.storage.backblaze.bucketName}/(.+)$`);
    const match = url.match(pattern);

    return match ? match[1] : null;
  }
}
