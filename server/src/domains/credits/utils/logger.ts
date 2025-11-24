/**
 * Structured Logger for Credit Operations
 * Provides consistent logging with context and levels
 */

export enum LogLevel {
  DEBUG = 'debug',
  INFO = 'info',
  WARN = 'warn',
  ERROR = 'error',
}

export interface LogContext {
  userId?: string;
  operationType?: string;
  transactionId?: string;
  amount?: number;
  [key: string]: any;
}

class CreditLogger {
  private shouldLog(level: LogLevel): boolean {
    // In production, only log WARN and ERROR by default
    // Can be configured via environment variable
    const logLevel = process.env.CREDIT_LOG_LEVEL || 'warn';
    const levels = [LogLevel.DEBUG, LogLevel.INFO, LogLevel.WARN, LogLevel.ERROR];
    const currentLevelIndex = levels.indexOf(logLevel as LogLevel);
    const messageLevelIndex = levels.indexOf(level);
    
    return messageLevelIndex >= currentLevelIndex;
  }

  private formatMessage(level: LogLevel, message: string, context?: LogContext): string {
    const timestamp = new Date().toISOString();
    const contextStr = context ? JSON.stringify(context) : '';
    return `[${timestamp}] [${level.toUpperCase()}] ${message} ${contextStr}`;
  }

  debug(message: string, context?: LogContext): void {
    if (this.shouldLog(LogLevel.DEBUG)) {
      console.debug(this.formatMessage(LogLevel.DEBUG, message, context));
    }
  }

  info(message: string, context?: LogContext): void {
    if (this.shouldLog(LogLevel.INFO)) {
      console.info(this.formatMessage(LogLevel.INFO, message, context));
    }
  }

  warn(message: string, context?: LogContext): void {
    if (this.shouldLog(LogLevel.WARN)) {
      console.warn(this.formatMessage(LogLevel.WARN, message, context));
    }
  }

  error(message: string, error?: Error | unknown, context?: LogContext): void {
    if (this.shouldLog(LogLevel.ERROR)) {
      const errorContext = {
        ...context,
        error: error instanceof Error ? {
          message: error.message,
          stack: error.stack,
          name: error.name,
        } : error,
      };
      console.error(this.formatMessage(LogLevel.ERROR, message, errorContext));
    }
  }

  /**
   * Log operation start
   */
  operationStart(operationType: string, context?: LogContext): void {
    this.info(`Operation started: ${operationType}`, {
      operationType,
      ...context,
    });
  }

  /**
   * Log operation success
   */
  operationSuccess(operationType: string, context?: LogContext): void {
    this.info(`Operation succeeded: ${operationType}`, {
      operationType,
      ...context,
    });
  }

  /**
   * Log operation failure
   */
  operationFailure(operationType: string, error: Error | unknown, context?: LogContext): void {
    this.error(`Operation failed: ${operationType}`, error, {
      operationType,
      ...context,
    });
  }

  /**
   * Log balance adjustment
   */
  balanceAdjustment(userId: string, delta: number, newBalance: number, context?: LogContext): void {
    this.info(`Balance adjusted`, {
      userId,
      delta,
      newBalance,
      ...context,
    });
  }

  /**
   * Log rate limit hit
   */
  rateLimitHit(userId: string, operationType: string, context?: LogContext): void {
    this.warn(`Rate limit hit`, {
      userId,
      operationType,
      ...context,
    });
  }
}

export const creditLogger = new CreditLogger();

