/**
 * Prisma Error Handling Utilities
 * 
 * Provides comprehensive error handling for Prisma operations
 * with user-friendly error messages and proper error types.
 */

import { Prisma } from '@prisma/client';
import logger from './logger';

export class DatabaseError extends Error {
  public readonly code: string;
  public readonly statusCode: number;
  public readonly isOperational: boolean;

  constructor(message: string, code: string, statusCode: number = 500) {
    super(message);
    this.name = 'DatabaseError';
    this.code = code;
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

export class RecordNotFoundError extends DatabaseError {
  constructor(model: string, identifier?: string) {
    const message = identifier
      ? `${model} with identifier '${identifier}' not found`
      : `${model} not found`;
    super(message, 'RECORD_NOT_FOUND', 404);
    this.name = 'RecordNotFoundError';
  }
}

export class UniqueConstraintError extends DatabaseError {
  public readonly fields: string[];

  constructor(fields: string[], model?: string) {
    const message = model
      ? `${model} with these values already exists: ${fields.join(', ')}`
      : `Record with these values already exists: ${fields.join(', ')}`;
    super(message, 'UNIQUE_CONSTRAINT_VIOLATION', 409);
    this.name = 'UniqueConstraintError';
    this.fields = fields;
  }
}

export class ForeignKeyConstraintError extends DatabaseError {
  constructor(model: string, relatedModel?: string) {
    const message = relatedModel
      ? `Cannot complete operation: ${model} references non-existent ${relatedModel}`
      : `Foreign key constraint violation for ${model}`;
    super(message, 'FOREIGN_KEY_CONSTRAINT_VIOLATION', 400);
    this.name = 'ForeignKeyConstraintError';
  }
}

export class PrismaValidationError extends DatabaseError {
  constructor(message: string) {
    super(message, 'VALIDATION_ERROR', 400);
    this.name = 'PrismaValidationError';
  }
}

/**
 * Parse Prisma error and return a user-friendly error
 */
export function handlePrismaError(error: unknown, model?: string): DatabaseError {
  // Prisma Client Known Request Error
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    switch (error.code) {
      case 'P2000':
        return new PrismaValidationError(
          'The provided value is too long for the column'
        );

      case 'P2001':
        return new RecordNotFoundError(model || 'Record');

      case 'P2002': {
        const target = error.meta?.target as string[] | undefined;
        const fields = target || ['unknown'];
        return new UniqueConstraintError(fields, model);
      }

      case 'P2003': {
        const fieldName = error.meta?.field_name as string | undefined;
        return new ForeignKeyConstraintError(
          model || 'Record',
          fieldName
        );
      }

      case 'P2004':
        return new DatabaseError(
          'A constraint failed on the database',
          'CONSTRAINT_FAILED',
          400
        );

      case 'P2011':
        return new PrismaValidationError('Null constraint violation');

      case 'P2014':
        return new DatabaseError(
          'The change would violate a required relation',
          'REQUIRED_RELATION_VIOLATION',
          400
        );

      case 'P2015':
        return new RecordNotFoundError(model || 'Related record');

      case 'P2025':
        return new RecordNotFoundError(model || 'Record');

      case 'P2016':
        return new PrismaValidationError('Query interpretation error');

      case 'P2017':
        return new DatabaseError(
          'The records for relation are not connected',
          'RELATION_NOT_CONNECTED',
          400
        );

      case 'P2018':
        return new PrismaValidationError('Required connected records not found');

      case 'P2019':
        return new PrismaValidationError('Input error');

      case 'P2020':
        return new PrismaValidationError('Value out of range for the type');

      case 'P2021':
        return new DatabaseError(
          'Table does not exist in the database',
          'TABLE_NOT_FOUND',
          500
        );

      case 'P2022':
        return new DatabaseError(
          'Column does not exist in the database',
          'COLUMN_NOT_FOUND',
          500
        );

      case 'P2023':
        return new DatabaseError(
          'Inconsistent column data',
          'INCONSISTENT_COLUMN_DATA',
          500
        );

      case 'P2024':
        return new DatabaseError(
          'Connection timeout',
          'CONNECTION_TIMEOUT',
          503
        );

      case 'P2034':
        return new DatabaseError(
          'Transaction conflict',
          'TRANSACTION_CONFLICT',
          409
        );

      default:
        logger.error('Unhandled Prisma error code', {
          code: error.code,
          message: error.message,
        });
        return new DatabaseError(
          'A database error occurred',
          error.code,
          500
        );
    }
  }

  // Prisma Client Validation Error
  if (error instanceof Prisma.PrismaClientValidationError) {
    return new PrismaValidationError('Invalid data provided to database');
  }

  // Prisma Client Initialization Error
  if (error instanceof Prisma.PrismaClientInitializationError) {
    logger.error('Prisma initialization error', { error: error.message });
    return new DatabaseError(
      'Database connection failed',
      'DB_CONNECTION_ERROR',
      503
    );
  }

  // Prisma Client Rust Panic Error
  if (error instanceof Prisma.PrismaClientRustPanicError) {
    logger.error('Prisma Rust panic', { error: error.message });
    return new DatabaseError(
      'Internal database error',
      'INTERNAL_DB_ERROR',
      500
    );
  }

  // Generic Error
  if (error instanceof Error) {
    return new DatabaseError(error.message, 'UNKNOWN_DB_ERROR', 500);
  }

  // Unknown error type
  return new DatabaseError(
    'An unexpected database error occurred',
    'UNEXPECTED_ERROR',
    500
  );
}

/**
 * Safe wrapper for Prisma operations with error handling
 */
export async function withErrorHandling<T>(
  operation: () => Promise<T>,
  model?: string
): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    throw handlePrismaError(error, model);
  }
}

/**
 * Check if error is a Prisma error
 */
export function isPrismaError(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError ||
    error instanceof Prisma.PrismaClientValidationError ||
    error instanceof Prisma.PrismaClientInitializationError ||
    error instanceof Prisma.PrismaClientRustPanicError
  );
}

/**
 * Extract meaningful error message from Prisma error
 */
export function getPrismaErrorMessage(error: unknown): string {
  if (error instanceof DatabaseError) {
    return error.message;
  }

  if (isPrismaError(error)) {
    const dbError = handlePrismaError(error);
    return dbError.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'An unexpected error occurred';
}

