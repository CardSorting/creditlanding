/**
 * Base Repository Pattern
 * 
 * Provides a clean abstraction layer between business logic and database operations.
 * Includes error handling, logging, and common CRUD operations.
 */

import { Prisma, PrismaClient } from '@prisma/client';
import { prisma } from '../prisma';
import { withErrorHandling } from '../../../shared/utils/prismaErrors';
import logger from '../../../shared/utils/logger';

export type PrismaModel = keyof Omit<
  PrismaClient,
  | '$connect'
  | '$disconnect'
  | '$on'
  | '$transaction'
  | '$use'
  | '$extends'
  | '$executeRaw'
  | '$executeRawUnsafe'
  | '$queryRaw'
  | '$queryRawUnsafe'
>;

export interface FindManyOptions<T> {
  where?: T;
  orderBy?: any;
  skip?: number;
  take?: number;
  include?: any;
  select?: any;
}

export interface PaginationResult<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

/**
 * Base Repository class with common CRUD operations
 */
export abstract class BaseRepository<
  TModel extends PrismaModel,
  TWhereInput = any,
  TCreateInput = any,
  TUpdateInput = any
> {
  protected readonly model: TModel;
  protected readonly client: PrismaClient;

  constructor(model: TModel) {
    this.model = model;
    this.client = prisma;
  }

  /**
   * Get the Prisma delegate for the model
   */
  protected get delegate(): any {
    return (this.client as any)[this.model];
  }

  /**
   * Find a single record by unique identifier
   */
  async findUnique(where: any, include?: any): Promise<any | null> {
    return withErrorHandling(async () => {
      return this.delegate.findUnique({
        where,
        ...(include && { include }),
      });
    }, String(this.model));
  }

  /**
   * Find a single record or throw error
   */
  async findUniqueOrThrow(where: any, include?: any): Promise<any> {
    return withErrorHandling(async () => {
      return this.delegate.findUniqueOrThrow({
        where,
        ...(include && { include }),
      });
    }, String(this.model));
  }

  /**
   * Find first record matching criteria
   */
  async findFirst(options: FindManyOptions<TWhereInput>): Promise<any | null> {
    return withErrorHandling(async () => {
      return this.delegate.findFirst(options);
    }, String(this.model));
  }

  /**
   * Find many records
   */
  async findMany(options: FindManyOptions<TWhereInput> = {}): Promise<any[]> {
    return withErrorHandling(async () => {
      return this.delegate.findMany(options);
    }, String(this.model));
  }

  /**
   * Find many with pagination
   */
  async findManyPaginated(
    options: FindManyOptions<TWhereInput> & {
      page?: number;
      pageSize?: number;
    }
  ): Promise<PaginationResult<any>> {
    const page = options.page || 1;
    const pageSize = options.pageSize || 20;
    const skip = (page - 1) * pageSize;

    return withErrorHandling(async () => {
      const [data, total] = await Promise.all([
        this.delegate.findMany({
          ...options,
          skip,
          take: pageSize,
        }),
        this.delegate.count({
          where: options.where,
        }),
      ]);

      return {
        data,
        total,
        page,
        pageSize,
        totalPages: Math.ceil(total / pageSize),
      };
    }, String(this.model));
  }

  /**
   * Count records
   */
  async count(where?: TWhereInput): Promise<number> {
    return withErrorHandling(async () => {
      return this.delegate.count({ where });
    }, String(this.model));
  }

  /**
   * Create a new record
   */
  async create(data: TCreateInput, include?: any): Promise<any> {
    return withErrorHandling(async () => {
      logger.debug(`Creating ${String(this.model)}`, { data });
      return this.delegate.create({
        data,
        ...(include && { include }),
      });
    }, String(this.model));
  }

  /**
   * Create many records
   */
  async createMany(data: TCreateInput[], skipDuplicates = false): Promise<{ count: number }> {
    return withErrorHandling(async () => {
      logger.debug(`Creating multiple ${String(this.model)}`, { count: data.length });
      return this.delegate.createMany({
        data,
        skipDuplicates,
      });
    }, String(this.model));
  }

  /**
   * Update a record
   */
  async update(where: any, data: TUpdateInput, include?: any): Promise<any> {
    return withErrorHandling(async () => {
      logger.debug(`Updating ${String(this.model)}`, { where, data });
      return this.delegate.update({
        where,
        data,
        ...(include && { include }),
      });
    }, String(this.model));
  }

  /**
   * Update many records
   */
  async updateMany(where: TWhereInput, data: TUpdateInput): Promise<{ count: number }> {
    return withErrorHandling(async () => {
      logger.debug(`Updating multiple ${String(this.model)}`, { where, data });
      return this.delegate.updateMany({
        where,
        data,
      });
    }, String(this.model));
  }

  /**
   * Upsert a record (create or update)
   */
  async upsert(where: any, create: TCreateInput, update: TUpdateInput, include?: any): Promise<any> {
    return withErrorHandling(async () => {
      logger.debug(`Upserting ${String(this.model)}`, { where });
      return this.delegate.upsert({
        where,
        create,
        update,
        ...(include && { include }),
      });
    }, String(this.model));
  }

  /**
   * Delete a record
   */
  async delete(where: any): Promise<any> {
    return withErrorHandling(async () => {
      logger.debug(`Deleting ${String(this.model)}`, { where });
      return this.delegate.delete({ where });
    }, String(this.model));
  }

  /**
   * Delete many records
   */
  async deleteMany(where: TWhereInput): Promise<{ count: number }> {
    return withErrorHandling(async () => {
      logger.debug(`Deleting multiple ${String(this.model)}`, { where });
      return this.delegate.deleteMany({ where });
    }, String(this.model));
  }

  /**
   * Check if record exists
   */
  async exists(where: TWhereInput): Promise<boolean> {
    const count = await this.count(where);
    return count > 0;
  }

  /**
   * Execute a transaction
   */
  async transaction<T>(
    callback: (tx: Prisma.TransactionClient) => Promise<T>
  ): Promise<T> {
    return withErrorHandling(async () => {
      return this.client.$transaction(callback);
    }, String(this.model));
  }

  /**
   * Execute raw query
   */
  async queryRaw<T = any>(query: TemplateStringsArray, ...values: any[]): Promise<T> {
    return withErrorHandling(async () => {
      return this.client.$queryRaw(query, ...values);
    }, String(this.model));
  }

  /**
   * Execute raw mutation
   */
  async executeRaw(query: TemplateStringsArray, ...values: any[]): Promise<number> {
    return withErrorHandling(async () => {
      return this.client.$executeRaw(query, ...values);
    }, String(this.model));
  }
}

