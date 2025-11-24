/**
 * Advanced Query Builder
 * Enhanced query building with joins, subqueries, aggregations, and more
 */

import { QueryBuilder } from './queryBuilder';

export interface JoinConfig {
  type: 'INNER' | 'LEFT' | 'RIGHT' | 'FULL';
  table: string;
  on: string; // e.g., "table1.id = table2.foreign_id"
  alias?: string;
}

export interface OrderByConfig {
  column: string;
  direction: 'ASC' | 'DESC';
  nulls?: 'FIRST' | 'LAST';
}

export interface GroupByConfig {
  columns: string[];
  having?: string; // Raw HAVING clause
}

/**
 * Advanced Query Builder with support for:
 * - Multiple JOINs
 * - Subqueries
 * - Aggregations
 * - Complex ORDER BY
 * - GROUP BY / HAVING
 * - CTEs (Common Table Expressions)
 */
export class AdvancedQueryBuilder extends QueryBuilder {
  private selectColumns: string[] = [];
  private fromTable: string = '';
  private joins: JoinConfig[] = [];
  private groupBy: GroupByConfig | null = null;
  private orderBy: OrderByConfig[] = [];
  private limitValue: number | null = null;
  private offsetValue: number = 0;
  private ctes: Array<{ name: string; query: string; params: any[] }> = [];

  /**
   * Set SELECT columns
   */
  select(columns: string | string[]): this {
    if (Array.isArray(columns)) {
      this.selectColumns.push(...columns);
    } else {
      this.selectColumns.push(columns);
    }
    return this;
  }

  /**
   * Set FROM table
   */
  from(table: string, alias?: string): this {
    this.fromTable = alias ? `${table} AS ${alias}` : table;
    return this;
  }

  /**
   * Add a JOIN
   */
  join(config: JoinConfig): this {
    this.joins.push(config);
    return this;
  }

  /**
   * Add INNER JOIN (shorthand)
   */
  innerJoin(table: string, on: string, alias?: string): this {
    return this.join({ type: 'INNER', table, on, alias });
  }

  /**
   * Add LEFT JOIN (shorthand)
   */
  leftJoin(table: string, on: string, alias?: string): this {
    return this.join({ type: 'LEFT', table, on, alias });
  }

  /**
   * Add GROUP BY clause
   */
  groupByColumns(columns: string[], having?: string): this {
    this.groupBy = { columns, having };
    return this;
  }

  /**
   * Add ORDER BY clause
   */
  orderByColumn(column: string, direction: 'ASC' | 'DESC' = 'DESC', nulls?: 'FIRST' | 'LAST'): this {
    this.orderBy.push({ column, direction, nulls });
    return this;
  }

  /**
   * Set LIMIT
   */
  limit(value: number): this {
    this.limitValue = value;
    return this;
  }

  /**
   * Set OFFSET
   */
  offset(value: number): this {
    this.offsetValue = value;
    return this;
  }

  /**
   * Add a CTE (Common Table Expression)
   */
  withCte(name: string, query: string, params: any[] = []): this {
    this.ctes.push({ name, query, params });
    return this;
  }

  /**
   * Build the complete SQL query
   */
  build(): { sql: string; params: any[] } {
    const parts: string[] = [];
    const allParams: any[] = [];

    // Build CTEs if any
    if (this.ctes.length > 0) {
      const cteParts = this.ctes.map((cte, index) => {
        allParams.push(...cte.params);
        return index === 0 
          ? `${cte.name} AS (${cte.query})`
          : `, ${cte.name} AS (${cte.query})`;
      });
      parts.push(`WITH ${cteParts.join(' ')}`);
    }

    // Build SELECT
    const selectClause = this.selectColumns.length > 0
      ? `SELECT ${this.selectColumns.join(', ')}`
      : 'SELECT *';
    parts.push(selectClause);

    // Build FROM
    if (this.fromTable) {
      parts.push(`FROM ${this.fromTable}`);
    }

    // Build JOINs
    for (const join of this.joins) {
      const tableName = join.alias ? `${join.table} AS ${join.alias}` : join.table;
      parts.push(`${join.type} JOIN ${tableName} ON ${join.on}`);
    }

    // Build WHERE (from parent QueryBuilder)
    const whereClause = this.buildWhere();
    if (whereClause) {
      parts.push(whereClause);
      allParams.push(...this.getParams());
    }

    // Build GROUP BY
    if (this.groupBy) {
      parts.push(`GROUP BY ${this.groupBy.columns.join(', ')}`);
      if (this.groupBy.having) {
        parts.push(`HAVING ${this.groupBy.having}`);
      }
    }

    // Build ORDER BY
    if (this.orderBy.length > 0) {
      const orderParts = this.orderBy.map(order => {
        let clause = `${order.column} ${order.direction}`;
        if (order.nulls) {
          clause += ` NULLS ${order.nulls}`;
        }
        return clause;
      });
      parts.push(`ORDER BY ${orderParts.join(', ')}`);
    }

    // Build LIMIT and OFFSET
    if (this.limitValue !== null) {
      parts.push(`LIMIT ${this.limitValue}`);
    }
    if (this.offsetValue > 0) {
      parts.push(`OFFSET ${this.offsetValue}`);
    }

    return {
      sql: parts.join(' '),
      params: allParams,
    };
  }

  /**
   * Reset the builder
   */
  reset(): this {
    super.reset();
    this.selectColumns = [];
    this.fromTable = '';
    this.joins = [];
    this.groupBy = null;
    this.orderBy = [];
    this.limitValue = null;
    this.offsetValue = 0;
    this.ctes = [];
    return this;
  }

  /**
   * Create a new AdvancedQueryBuilder instance
   */
  static create(): AdvancedQueryBuilder {
    return new AdvancedQueryBuilder();
  }
}

