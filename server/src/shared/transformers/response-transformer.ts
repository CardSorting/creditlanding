/**
 * Response transformer utilities
 * Transform data before sending responses
 */

export class ResponseTransformer {
  /**
   * Transform entity to response format
   * Removes sensitive fields, formats dates, etc.
   */
  static transformEntity<T extends Record<string, unknown>>(
    entity: T,
    excludeFields: string[] = []
  ): Partial<T> {
    const transformed = { ...entity };

    // Remove excluded fields
    for (const field of excludeFields) {
      delete transformed[field];
    }

    // Format dates
    for (const [key, value] of Object.entries(transformed)) {
      if (value instanceof Date) {
        transformed[key] = value.toISOString() as T[Extract<keyof T, string>];
      }
    }

    return transformed;
  }

  /**
   * Transform array of entities
   */
  static transformEntities<T extends Record<string, unknown>>(
    entities: T[],
    excludeFields: string[] = []
  ): Partial<T>[] {
    return entities.map((entity) => this.transformEntity(entity, excludeFields));
  }

  /**
   * Add metadata to response
   */
  static addMetadata<T>(
    data: T,
    metadata: Record<string, unknown>
  ): T & { _meta: Record<string, unknown> } {
    return {
      ...(data as object),
      _meta: metadata,
    } as T & { _meta: Record<string, unknown> };
  }

  /**
   * Sanitize response (remove sensitive data)
   */
  static sanitize<T extends Record<string, unknown>>(
    data: T,
    sensitiveFields: string[] = ['password', 'token', 'secret', 'key']
  ): Partial<T> {
    const sanitized = { ...data };

    for (const field of sensitiveFields) {
      if (field in sanitized) {
        delete sanitized[field];
      }
    }

    return sanitized;
  }
}

