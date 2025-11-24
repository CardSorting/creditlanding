import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { NotFoundError, BadRequestError, InternalServerError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';
import { BackblazeService } from '../../../infrastructure/storage/backblazeService';
import config from '../../../infrastructure/config';

export interface UserDesign {
  id: string;
  user_id: string;
  name: string;
  image_data_url: string; // Backblaze file URL (or data URL fallback)
  image_file_id?: string | null;
  variant_type: 'alpha' | 'beta';
  design_set_id: string; // Required: Groups alpha/beta pairs created together
  base_template_url?: string;
  overlay_image_url?: string;
  prompt?: string;
  created_at: Date;
  updated_at: Date;
}

export interface CreateUserDesignInput {
  name: string;
  imageDataUrl: string;
  variantType: 'alpha' | 'beta';
  designSetId: string; // Required set ID to group designs
  baseTemplateUrl?: string;
  overlayImageUrl?: string;
  prompt?: string;
}

export interface UserDesignQuery {
  userId: string;
  variantType?: 'alpha' | 'beta';
  limit?: number;
  offset?: number;
}

export class UserDesignService {
  /**
   * Initialize the user_designs table if it doesn't exist
   */
  static async initializeTable(): Promise<void> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      logger.warn('Database pool not available, skipping table initialization');
      return;
    }

    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS user_designs (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id VARCHAR(255) NOT NULL,
          name VARCHAR(255) NOT NULL,
          image_data_url TEXT NOT NULL,
          variant_type VARCHAR(10) NOT NULL CHECK (variant_type IN ('alpha', 'beta')),
          design_set_id UUID NOT NULL,
          base_template_url TEXT,
          overlay_image_url TEXT,
          prompt TEXT,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        ALTER TABLE user_designs
          ADD COLUMN IF NOT EXISTS image_file_id TEXT;

        CREATE INDEX IF NOT EXISTS idx_user_designs_user_id ON user_designs(user_id);
        CREATE INDEX IF NOT EXISTS idx_user_designs_created_at ON user_designs(created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_user_designs_variant_type ON user_designs(variant_type);
        CREATE INDEX IF NOT EXISTS idx_user_designs_set_id ON user_designs(design_set_id);
      `);
      logger.info('User designs table initialized');
    } catch (error: any) {
      logger.error('Failed to initialize user_designs table', {
        error: error?.message,
        stack: error?.stack,
      });
      // Don't throw - allow app to continue without database
    }
  }

  /**
   * Create a new user design
   */
  static async create(
    userId: string,
    input: CreateUserDesignInput
  ): Promise<UserDesign> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    if (!userId) {
      throw new BadRequestError('User ID is required');
    }

    if (!input.name || !input.imageDataUrl) {
      throw new BadRequestError('Name and image data URL are required');
    }

    if (!input.designSetId) {
      throw new BadRequestError('Design set ID is required');
    }

    if (!['alpha', 'beta'].includes(input.variantType)) {
      throw new BadRequestError('Variant type must be "alpha" or "beta"');
    }

    try {
      // Upload image to Backblaze when configured
      let imageUrl = input.imageDataUrl;
      let imageFileId: string | null = null;

      if (config.storage.backblaze.enabled) {
        const uploadResult = await BackblazeService.uploadImageFromDataUrl(input.imageDataUrl, {
          userId,
          designSetId: input.designSetId,
          variantType: input.variantType,
        });
        imageUrl = uploadResult.url;
        imageFileId = uploadResult.fileId;
      } else {
        logger.warn('Backblaze storage is not configured; storing raw image data');
      }

      const result = await pool.query<UserDesign>(
        `
        INSERT INTO user_designs (
          user_id, name, image_data_url, image_file_id, variant_type, design_set_id,
          base_template_url, overlay_image_url, prompt
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING *
        `,
        [
          userId,
          input.name,
          imageUrl,
          imageFileId,
          input.variantType,
          input.designSetId,
          input.baseTemplateUrl || null,
          input.overlayImageUrl || null,
          input.prompt || null,
        ]
      );

      if (!result.rows || result.rows.length === 0) {
        throw new InternalServerError('Failed to create user design');
      }

      logger.info('User design created', {
        designId: result.rows[0].id,
        userId,
        variantType: input.variantType,
        designSetId: input.designSetId,
        storage: config.storage.backblaze.enabled ? 'backblaze' : 'inline',
      });

      return result.rows[0];
    } catch (error: any) {
      logger.error('Failed to create user design', {
        error: error?.message,
        userId,
      });

      if (error instanceof BadRequestError || error instanceof InternalServerError) {
        throw error;
      }

      throw new InternalServerError('Failed to create user design');
    }
  }

  /**
   * Get user designs with pagination, grouped by sets
   */
  static async getUserDesigns(
    query: UserDesignQuery
  ): Promise<{ designs: UserDesign[]; total: number; sets: Array<{ setId: string; designs: UserDesign[] }> }> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    const limit = query.limit || 50;
    const offset = query.offset || 0;

    try {
      let whereClause = 'WHERE user_id = $1';
      const params: any[] = [query.userId];
      let paramIndex = 2;

      if (query.variantType) {
        whereClause += ` AND variant_type = $${paramIndex}`;
        params.push(query.variantType);
        paramIndex++;
      }

      // Get total count
      const countResult = await pool.query<{ count: string }>(
        `SELECT COUNT(*) as count FROM user_designs ${whereClause}`,
        params
      );
      const total = parseInt(countResult.rows[0]?.count || '0', 10);

      // Get designs ordered by set (grouped by set_id, then by variant type)
      const limitParam = paramIndex;
      const offsetParam = paramIndex + 1;
      const designsResult = await pool.query<UserDesign>(
        `
        SELECT * FROM user_designs
        ${whereClause}
        ORDER BY 
          design_set_id DESC,
          variant_type ASC,
          created_at DESC
        LIMIT $${limitParam} OFFSET $${offsetParam}
        `,
        [...params, limit, offset]
      );

      const designs = designsResult.rows || [];
      
      // Group designs by set_id (all designs must have a set_id)
      const setsMap = new Map<string, UserDesign[]>();

      designs.forEach(design => {
        if (!design.design_set_id) {
          logger.warn('Design found without set_id, skipping', { designId: design.id });
          return;
        }
        
        if (!setsMap.has(design.design_set_id)) {
          setsMap.set(design.design_set_id, []);
        }
        setsMap.get(design.design_set_id)!.push(design);
      });

      // Convert map to array of sets
      const sets = Array.from(setsMap.entries()).map(([setId, setDesigns]) => ({
        setId,
        designs: setDesigns.sort((a, b) => {
          // Sort alpha first, then beta
          if (a.variant_type === 'alpha' && b.variant_type === 'beta') return -1;
          if (a.variant_type === 'beta' && b.variant_type === 'alpha') return 1;
          return 0;
        })
      }));

      return {
        designs,
        total,
        sets,
      };
    } catch (error: any) {
      logger.error('Failed to get user designs', {
        error: error?.message,
        userId: query.userId,
      });
      throw new InternalServerError('Failed to retrieve user designs');
    }
  }

  /**
   * Get a single design by ID (only if it belongs to the user)
   */
  static async getById(designId: string, userId: string): Promise<UserDesign> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      const result = await pool.query<UserDesign>(
        `
        SELECT * FROM user_designs
        WHERE id = $1 AND user_id = $2
        `,
        [designId, userId]
      );

      if (!result.rows || result.rows.length === 0) {
        throw new NotFoundError(`Design with ID "${designId}" not found`);
      }

      return result.rows[0];
    } catch (error: any) {
      if (error instanceof NotFoundError) {
        throw error;
      }

      logger.error('Failed to get user design by ID', {
        error: error?.message,
        designId,
        userId,
      });
      throw new InternalServerError('Failed to retrieve user design');
    }
  }

  /**
   * Delete a user design
   */
  static async delete(designId: string, userId: string): Promise<void> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      const result = await pool.query<UserDesign>(
        `
        DELETE FROM user_designs
        WHERE id = $1 AND user_id = $2
        RETURNING *
        `,
        [designId, userId]
      );

      if (result.rowCount === 0) {
        throw new NotFoundError(`Design with ID "${designId}" not found`);
      }

      const deletedDesign = result.rows[0];

      if (config.storage.backblaze.enabled) {
        const fileName = BackblazeService.extractFileNameFromUrl(deletedDesign?.image_data_url) || undefined;
        const fileId = deletedDesign?.image_file_id || undefined;

        BackblazeService.deleteFileVersion(fileId, fileName).catch(
          (error) => {
            logger.error('Failed to delete Backblaze file for design', {
              error: error?.message,
              designId,
              userId,
            });
          }
        );
      }

      logger.info('User design deleted', {
        designId,
        userId,
      });
    } catch (error: any) {
      if (error instanceof NotFoundError) {
        throw error;
      }

      logger.error('Failed to delete user design', {
        error: error?.message,
        designId,
        userId,
      });
      throw new InternalServerError('Failed to delete user design');
    }
  }

  /**
   * Get purchased designs with seller metadata
   */
  static async getPurchasedDesigns(
    buyerId: string,
    variantType?: 'alpha' | 'beta'
  ): Promise<Array<{
    setId: string;
    designs: UserDesign[];
    purchaseInfo: {
      purchaseId: string;
      listingId: string;
      sellerId: string;
      sellerHandle: string | null;
      listingTitle: string;
      creditsSpent: number;
      purchasedAt: Date;
    };
  }>> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      let variantFilter = '';
      const params: any[] = [buyerId];
      if (variantType) {
        variantFilter = `AND ud.variant_type = $2`;
        params.push(variantType);
      }

      const query = `
        SELECT 
          dsp.design_set_id,
          dsp.id as purchase_id,
          dsp.listing_id,
          dsp.seller_id,
          dsp.credits_spent,
          dsp.created_at as purchased_at,
          ml.seller_handle,
          ml.title as listing_title,
          json_agg(
            jsonb_build_object(
              'id', ud.id,
              'user_id', ud.user_id,
              'name', ud.name,
              'image_data_url', ud.image_data_url,
              'image_file_id', ud.image_file_id,
              'variant_type', ud.variant_type,
              'design_set_id', ud.design_set_id,
              'base_template_url', ud.base_template_url,
              'overlay_image_url', ud.overlay_image_url,
              'prompt', ud.prompt,
              'created_at', ud.created_at,
              'updated_at', ud.updated_at
            )
          ) FILTER (WHERE ud.id IS NOT NULL) as designs
        FROM design_set_purchases dsp
        INNER JOIN marketplace_listings ml ON ml.id = dsp.listing_id
        LEFT JOIN user_designs ud ON ud.design_set_id = dsp.design_set_id ${variantFilter}
        WHERE dsp.buyer_id = $1
        GROUP BY dsp.design_set_id, dsp.id, dsp.listing_id, dsp.seller_id, dsp.credits_spent, dsp.created_at, ml.seller_handle, ml.title
        ORDER BY dsp.created_at DESC
      `;

      const result = await pool.query(query, params);

      return result.rows.map((row: any) => ({
        setId: row.design_set_id,
        designs: (row.designs || []).map((d: any) => ({
          ...d,
          created_at: new Date(d.created_at),
          updated_at: new Date(d.updated_at),
        })),
        purchaseInfo: {
          purchaseId: row.purchase_id,
          listingId: row.listing_id,
          sellerId: row.seller_id,
          sellerHandle: row.seller_handle,
          listingTitle: row.listing_title,
          creditsSpent: row.credits_spent,
          purchasedAt: new Date(row.purchased_at),
        },
      }));
    } catch (error: any) {
      logger.error('Failed to get purchased designs', {
        error: error?.message,
        buyerId,
      });
      throw new InternalServerError('Failed to retrieve purchased designs');
    }
  }

  /**
   * Get user design statistics
   */
  static async getUserStats(userId: string): Promise<{
    totalDesigns: number;
    alphaCount: number;
    betaCount: number;
    latestDesignAt?: Date;
  }> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      const result = await pool.query<{
        total: string;
        alpha_count: string;
        beta_count: string;
        latest_design_at: Date | null;
      }>(
        `
        SELECT 
          COUNT(*) as total,
          COUNT(*) FILTER (WHERE variant_type = 'alpha') as alpha_count,
          COUNT(*) FILTER (WHERE variant_type = 'beta') as beta_count,
          MAX(created_at) as latest_design_at
        FROM user_designs
        WHERE user_id = $1
        `,
        [userId]
      );

      const row = result.rows[0];

      return {
        totalDesigns: parseInt(row?.total || '0', 10),
        alphaCount: parseInt(row?.alpha_count || '0', 10),
        betaCount: parseInt(row?.beta_count || '0', 10),
        latestDesignAt: row?.latest_design_at || undefined,
      };
    } catch (error: any) {
      logger.error('Failed to get user design stats', {
        error: error?.message,
        userId,
      });
      throw new InternalServerError('Failed to retrieve user design statistics');
    }
  }
}
