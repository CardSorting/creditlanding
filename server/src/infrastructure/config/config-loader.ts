import dotenv from 'dotenv';
import { validateEnvironment, type Environment } from './environment';
import logger from '../../shared/utils/logger';

/**
 * Load and validate configuration
 */
export function loadConfig(): Environment {
  // Load .env file
  dotenv.config();

  try {
    const config = validateEnvironment(process.env);
    logger.info('Configuration loaded successfully', {
      environment: config.NODE_ENV,
      port: config.PORT,
    });
    return config;
  } catch (error) {
    logger.error('Invalid configuration', { error });
    throw new Error(`Configuration validation failed: ${error}`);
  }
}

/**
 * Get configuration with defaults
 */
export function getConfig(): Environment {
  return validateEnvironment(process.env);
}

