/**
 * Base DTO (Data Transfer Object) classes
 * DTOs are used to transfer data between layers and validate structure
 */

import { z } from 'zod';

/**
 * Base DTO with validation schema
 */
export abstract class BaseDTO<T = unknown> {
  abstract schema: z.ZodSchema<T>;
  
  /**
   * Validate and parse data using the schema (instance method)
   */
  validate(data: unknown): T {
    const parsed = this.schema.parse(data);
    return Object.assign(this, parsed) as T;
  }
  
  /**
   * Validate and parse data using the schema (static method)
   */
  static validate<T extends BaseDTO>(this: new () => T, data: unknown): T {
    const instance = new this();
    const parsed = instance.schema.parse(data);
    return Object.assign(instance, parsed) as T;
  }
  
  /**
   * Safe parse - returns success/error instead of throwing
   */
  static safeParse<T extends BaseDTO>(this: new () => T, data: unknown) {
    const instance = new this();
    return instance.schema.safeParse(data);
  }
}

/**
 * Request DTO base class
 */
export abstract class RequestDTO<T = unknown> extends BaseDTO<T> {}

/**
 * Response DTO base class
 */
export abstract class ResponseDTO<T = unknown> extends BaseDTO<T> {}

