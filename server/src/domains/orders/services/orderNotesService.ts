/**
 * Order Notes Service
 * Manages order notes/communication between customers and admins (inspired by Shopify)
 */

import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { NotFoundError, BadRequestError, InternalServerError, ForbiddenError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';

export interface OrderNote {
  id: string;
  order_id: string;
  user_id: string;
  note_type: 'customer' | 'admin' | 'system';
  content: string;
  is_internal: boolean; // Internal notes only visible to admins
  created_at: Date;
  updated_at: Date;
}

export interface CreateOrderNoteInput {
  orderId: string;
  userId: string;
  content: string;
  noteType?: 'customer' | 'admin' | 'system';
  isInternal?: boolean;
}

export class OrderNotesService {
  /**
   * Initialize order notes table
   */
  static async initializeTable(): Promise<void> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      logger.warn('Database pool not available, skipping order notes table initialization');
      return;
    }

    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS order_notes (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          order_id UUID NOT NULL REFERENCES print_orders(id) ON DELETE CASCADE,
          user_id VARCHAR(255) NOT NULL,
          note_type VARCHAR(20) NOT NULL DEFAULT 'customer' CHECK (note_type IN ('customer', 'admin', 'system')),
          content TEXT NOT NULL,
          is_internal BOOLEAN NOT NULL DEFAULT false,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE INDEX IF NOT EXISTS idx_order_notes_order_id ON order_notes(order_id);
        CREATE INDEX IF NOT EXISTS idx_order_notes_user_id ON order_notes(user_id);
        CREATE INDEX IF NOT EXISTS idx_order_notes_created_at ON order_notes(created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_order_notes_order_created ON order_notes(order_id, created_at DESC);
      `);
      logger.info('Order notes table initialized');
    } catch (error: any) {
      logger.error('Failed to initialize order_notes table', {
        error: error?.message,
        stack: error?.stack,
      });
    }
  }

  /**
   * Create a new order note
   */
  static async createNote(input: CreateOrderNoteInput): Promise<OrderNote> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    if (!input.content || input.content.trim().length === 0) {
      throw new BadRequestError('Note content is required');
    }

    if (input.content.length > 5000) {
      throw new BadRequestError('Note content cannot exceed 5000 characters');
    }

    try {
      const result = await pool.query<OrderNote>(
        `
        INSERT INTO order_notes (
          order_id, user_id, note_type, content, is_internal
        )
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
        `,
        [
          input.orderId,
          input.userId,
          input.noteType || 'customer',
          input.content.trim(),
          input.isInternal || false,
        ]
      );

      logger.info('Order note created', {
        noteId: result.rows[0].id,
        orderId: input.orderId,
        userId: input.userId,
        noteType: input.noteType,
      });

      return result.rows[0];
    } catch (error: any) {
      logger.error('Failed to create order note', {
        error: error?.message,
        stack: error?.stack,
        input,
      });
      throw new InternalServerError('Failed to create order note');
    }
  }

  /**
   * Get notes for an order
   */
  static async getNotes(
    orderId: string,
    userId: string,
    userRole?: string
  ): Promise<OrderNote[]> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      // If admin, show all notes including internal ones
      // Otherwise, only show non-internal notes
      const isAdmin = userRole === 'admin';
      const query = isAdmin
        ? `SELECT * FROM order_notes WHERE order_id = $1 ORDER BY created_at DESC`
        : `SELECT * FROM order_notes WHERE order_id = $1 AND is_internal = false ORDER BY created_at DESC`;

      const result = await pool.query<OrderNote>(query, [orderId]);
      return result.rows;
    } catch (error: any) {
      logger.error('Failed to get order notes', {
        error: error?.message,
        stack: error?.stack,
        orderId,
        userId,
      });
      throw new InternalServerError('Failed to retrieve order notes');
    }
  }

  /**
   * Delete an order note (only by creator or admin)
   */
  static async deleteNote(noteId: string, userId: string, userRole?: string): Promise<void> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      // Get note to verify ownership
      const noteResult = await pool.query<OrderNote>(
        `SELECT * FROM order_notes WHERE id = $1`,
        [noteId]
      );

      if (noteResult.rows.length === 0) {
        throw new NotFoundError('Order note not found');
      }

      const note = noteResult.rows[0];

      // Only allow deletion by creator or admin
      if (note.user_id !== userId && userRole !== 'admin') {
        throw new ForbiddenError('You can only delete your own notes');
      }

      await pool.query(`DELETE FROM order_notes WHERE id = $1`, [noteId]);

      logger.info('Order note deleted', { noteId, userId, userRole });
    } catch (error: any) {
      if (
        error instanceof NotFoundError ||
        error instanceof ForbiddenError ||
        error instanceof BadRequestError
      ) {
        throw error;
      }
      logger.error('Failed to delete order note', {
        error: error?.message,
        stack: error?.stack,
        noteId,
        userId,
      });
      throw new InternalServerError('Failed to delete order note');
    }
  }
}

