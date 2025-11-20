import { neonDatabase } from './neonDatabase';
import { NotFoundError, BadRequestError, InternalServerError } from '../utils/errors';
import logger from '../utils/logger';

export interface UserDesign {
  id: string;
  user_id: string;
  name: string;
  image_data_url: string; // Base64 data URL
  variant_type: 'alpha' | 'beta';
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
          base_template_url TEXT,
          overlay_image_url TEXT,
          prompt TEXT,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE INDEX IF NOT EXISTS idx_user_designs_user_id ON user_designs(user_id);
        CREATE INDEX IF NOT EXISTS idx_user_designs_created_at ON user_designs(created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_user_designs_variant_type ON user_designs(variant_type);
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

    if (!['alpha', 'beta'].includes(input.variantType)) {
      throw new BadRequestError('Variant type must be "alpha" or "beta"');
    }

    try {
      const result = await pool.query<UserDesign>(
        `
        INSERT INTO user_designs (
          user_id, name, image_data_url, variant_type,
          base_template_url, overlay_image_url, prompt
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *
        `,
        [
          userId,
          input.name,
          input.imageDataUrl,
          input.variantType,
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
   * Get user designs with pagination
   */
  static async getUserDesigns(
    query: UserDesignQuery
  ): Promise<{ designs: UserDesign[]; total: number }> {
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

      // Get designs
      const limitParam = paramIndex;
      const offsetParam = paramIndex + 1;
      const designsResult = await pool.query<UserDesign>(
        `
        SELECT * FROM user_designs
        ${whereClause}
        ORDER BY created_at DESC
        LIMIT $${limitParam} OFFSET $${offsetParam}
        `,
        [...params, limit, offset]
      );

      return {
        designs: designsResult.rows || [],
        total,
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
      const result = await pool.query(
        `
        DELETE FROM user_designs
        WHERE id = $1 AND user_id = $2
        `,
        [designId, userId]
      );

      if (result.rowCount === 0) {
        throw new NotFoundError(`Design with ID "${designId}" not found`);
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

