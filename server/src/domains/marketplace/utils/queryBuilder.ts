/**
 * Query Builder Utility
 * Simplifies building dynamic WHERE clauses and parameterized queries
 */

export interface QueryCondition {
  column: string;
  operator: '=' | '!=' | '>' | '>=' | '<' | '<=' | 'LIKE' | 'IN' | 'IS NULL' | 'IS NOT NULL';
  value?: any;
  optional?: boolean; // If true, only adds condition if value is truthy
}

/**
 * Build WHERE clause with parameterized values
 */
export class QueryBuilder {
  private conditions: string[] = [];
  private params: any[] = [];
  private paramIndex: number = 1;

  /**
   * Add a condition to the WHERE clause
   */
  addCondition(column: string, operator: QueryCondition['operator'], value?: any, optional: boolean = false): this {
    if (optional && (value === undefined || value === null || value === '')) {
      return this;
    }

    let condition: string;
    
    switch (operator) {
      case 'IS NULL':
      case 'IS NOT NULL':
        condition = `${column} ${operator}`;
        break;
      case 'IN':
        if (Array.isArray(value) && value.length > 0) {
          const placeholders = value.map(() => `$${this.paramIndex++}`).join(', ');
          condition = `${column} IN (${placeholders})`;
          this.params.push(...value);
        } else {
          return this; // Skip empty IN clauses
        }
        break;
      case 'LIKE':
        condition = `${column} ${operator} $${this.paramIndex}`;
        this.params.push(`%${value}%`);
        this.paramIndex++;
        break;
      default:
        condition = `${column} ${operator} $${this.paramIndex}`;
        this.params.push(value);
        this.paramIndex++;
    }

    this.conditions.push(condition);
    return this;
  }

  /**
   * Add an equality condition (shorthand)
   */
  equals(column: string, value: any, optional: boolean = false): this {
    return this.addCondition(column, '=', value, optional);
  }

  /**
   * Add a greater than or equal condition
   */
  gte(column: string, value: any, optional: boolean = false): this {
    return this.addCondition(column, '>=', value, optional);
  }

  /**
   * Add a less than or equal condition
   */
  lte(column: string, value: any, optional: boolean = false): this {
    return this.addCondition(column, '<=', value, optional);
  }

  /**
   * Add a LIKE condition (for text search)
   */
  like(column: string, value: any, optional: boolean = false): this {
    return this.addCondition(column, 'LIKE', value, optional);
  }

  /**
   * Add an IN condition
   */
  in(column: string, values: any[], optional: boolean = false): this {
    return this.addCondition(column, 'IN', values, optional);
  }

  /**
   * Add a custom condition directly
   */
  addRaw(condition: string, ...values: any[]): this {
    const placeholders = values.map(() => `$${this.paramIndex++}`);
    const formattedCondition = condition.replace(/\?/g, () => placeholders.shift() || '?');
    this.conditions.push(formattedCondition);
    this.params.push(...values);
    return this;
  }

  /**
   * Build the WHERE clause string
   */
  buildWhere(): string {
    if (this.conditions.length === 0) {
      return '';
    }
    return `WHERE ${this.conditions.join(' AND ')}`;
  }

  /**
   * Get the parameters array
   */
  getParams(): any[] {
    return this.params;
  }

  /**
   * Get the current parameter index
   */
  getParamIndex(): number {
    return this.paramIndex;
  }

  /**
   * Reset the builder
   */
  reset(): this {
    this.conditions = [];
    this.params = [];
    this.paramIndex = 1;
    return this;
  }

  /**
   * Create a new QueryBuilder instance
   */
  static create(): QueryBuilder {
    return new QueryBuilder();
  }
}

