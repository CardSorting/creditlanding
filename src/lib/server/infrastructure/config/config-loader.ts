import dotenv from 'dotenv';
import path from 'path';
import { validateEnvironment, type Environment } from './environment';
// Note: Using console instead of logger to avoid circular dependency
// (logger imports config, config-loader would import logger)

/**
 * Load and validate configuration
 */
export function loadConfig(): Environment {
  // Load .env file from project root
  dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

  try {
    const config = validateEnvironment(process.env);
    console.log('Configuration loaded successfully', {
      environment: config.NODE_ENV,
      port: config.PORT,
    });
    return config;
  } catch (error) {
    console.error('Invalid configuration', { error });
    throw new Error(`Configuration validation failed: ${error}`);
  }
}

/**
 * Get configuration with defaults
 */
export function getConfig(): Environment {
  return validateEnvironment(process.env);
}

