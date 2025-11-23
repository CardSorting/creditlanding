/**
 * Progress Tracker
 * Unified progress tracking service
 * Single source of truth for progress management
 * 
 * Principles:
 * - Single Source of Truth: All progress logic in one place
 * - DRY: No duplication of progress calculation
 * - Centralized: Easy to change progress tracking behavior
 */

import { getDatabasePool } from '../../utils/database';
import type { PoolClient } from 'pg';
import { DB_TABLES, DB_COLUMNS, PROGRESS_STAGES } from './constants';

export interface ProgressUpdate {
  listingId: string;
  status: 'pending' | 'generating' | 'completed' | 'failed';
  progress: number; // 0-100
  client?: PoolClient;
}

export interface ProgressStage {
  name: string;
  startPercent: number;
  endPercent: number;
  current: number;
  total: number;
}

/**
 * Centralized Progress Tracker
 * Single source of truth for all progress tracking
 */
export class ProgressTracker {
  /**
   * Update generation progress (single method for all progress updates)
   */
  static async updateProgress(update: ProgressUpdate): Promise<void> {
    const { listingId, status, progress, client } = update;
    const query = client || getDatabasePool();

    await query.query(
      `
        UPDATE ${DB_TABLES.MARKETPLACE_LISTINGS}
        SET 
          ${DB_COLUMNS.DROP_GENERATION_STATUS} = $1,
          ${DB_COLUMNS.DROP_GENERATION_PROGRESS} = $2,
          ${DB_COLUMNS.UPDATED_AT} = NOW()
        WHERE id = $3
      `,
      [status, progress, listingId]
    );
  }

  /**
   * Calculate progress for a stage
   */
  static calculateStageProgress(stage: ProgressStage): number {
    if (stage.total === 0) {
      return stage.startPercent;
    }

    const progressWithinStage = (stage.current / stage.total) * (stage.endPercent - stage.startPercent);
    return Math.min(
      Math.max(stage.startPercent + progressWithinStage, stage.startPercent),
      stage.endPercent
    );
  }

  /**
   * Get current progress from database
   */
  static async getCurrentProgress(listingId: string): Promise<{
    status: string;
    progress: number;
  } | null> {
    const pool = getDatabasePool();
    const result = await pool.query<{
      drop_generation_status: string;
      drop_generation_progress: number;
    }>(
      `
        SELECT ${DB_COLUMNS.DROP_GENERATION_STATUS}, ${DB_COLUMNS.DROP_GENERATION_PROGRESS}
        FROM ${DB_TABLES.MARKETPLACE_LISTINGS}
        WHERE id = $1
      `,
      [listingId]
    );

    if (result.rows.length === 0) {
      return null;
    }

    return {
      status: result.rows[0].drop_generation_status,
      progress: result.rows[0].drop_generation_progress,
    };
  }

  /**
   * Define standard progress stages (using centralized constants)
   */
  static readonly STAGES = PROGRESS_STAGES;
}

