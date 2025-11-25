import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { requireAuth } from '@/lib/server/api/auth';
import { BadRequestError, NotFoundError, UnauthorizedError } from '@/lib/server/api/error-handler';
import { validateRequest } from '@/lib/server/api/validator';
import { z } from 'zod';
import { getDatabasePool } from '@server/domains/drops/utils/database';
import { TraitGenerationConfig } from '@server/shared/utils/styleFactory/types';

const generateTraitsSchema = z.object({
  styleId: z.string(),
  stockLimit: z.number().int().min(1).max(10000),
  rarityDistribution: z.object({
    common: z.number(),
    uncommon: z.number(),
    rare: z.number(),
    epic: z.number(),
    legendary: z.number(),
  }).optional(),
  traitCategories: z.array(z.enum(['background', 'eyes', 'expression', 'clothing', 'accessories', 'specialEffects'])).optional(),
  ensureUniqueness: z.boolean().optional(),
  baseImageUrl: z.string().url(),
});

/**
 * POST /api/v1/drops/:listingId/generate-traits
 * Generate traits for a drop collection
 */
export const POST = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ listingId: string }> }
) => {
  const user = await requireAuth(request);
  const { listingId } = await params;
  
  if (!listingId) {
    throw new BadRequestError('Listing ID is required');
  }

  const body = await request.json();
  const validated = validateRequest(body, generateTraitsSchema);

  if (!validated.styleId || !validated.stockLimit) {
    throw new BadRequestError('styleId and stockLimit are required');
  }

  if (!validated.baseImageUrl) {
    throw new BadRequestError('baseImageUrl is required - this should be the user-selected avatar\'s outputImageUrl');
  }

  // Verify listing exists and user owns it
  const pool = getDatabasePool();
  const listingResult = await pool.query<{
    seller_id: string;
    is_drop: boolean;
  }>(
    `
      SELECT seller_id, is_drop
      FROM marketplace_listings
      WHERE id = $1
    `,
    [listingId]
  );

  if (listingResult.rows.length === 0) {
    throw new NotFoundError('Listing not found');
  }

  if (listingResult.rows[0].seller_id !== user.id) {
    throw new UnauthorizedError('You can only generate traits for your own drops');
  }

  if (!listingResult.rows[0].is_drop) {
    throw new BadRequestError('This listing is not a drop');
  }

  // Store config in database
  const config: TraitGenerationConfig = {
    styleId: validated.styleId,
    stockLimit: validated.stockLimit,
    rarityDistribution: validated.rarityDistribution,
    traitCategories: validated.traitCategories,
    ensureUniqueness: validated.ensureUniqueness !== false,
    baseImageUrl: validated.baseImageUrl,
  };

  await pool.query(
    `
      UPDATE marketplace_listings
      SET 
        drop_trait_config = $1,
        drop_generation_status = 'pending',
        drop_generation_progress = 0,
        updated_at = NOW()
      WHERE id = $2
    `,
    [JSON.stringify(config), listingId]
  );

  // Queue trait generation
  const { QueueManager } = await import('@server/shared/utils/queue');
  const { JobPriority } = await import('@server/shared/utils/queue');
  
  const queue = QueueManager.getQueue('trait-generation');
  
  const jobId = await queue.add('trait-generation', {
    listingId,
    config,
  }, {
    maxAttempts: 3,
    retryDelay: 10000,
    priority: JobPriority.NORMAL,
    timeout: 600000,
    tags: ['trait-generation', `style-${config.styleId}`, `stock-${config.stockLimit}`],
    metadata: {
      userId: user.id,
      stockLimit: config.stockLimit,
      styleId: config.styleId,
    },
  });

  return ApiResponseHelper.success(
    {
      listingId,
      status: 'pending',
      message: 'Trait generation queued',
      jobId,
    },
    'Trait generation queued',
    202
  );
});

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

