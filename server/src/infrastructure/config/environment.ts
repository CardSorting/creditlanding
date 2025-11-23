import { z } from 'zod';

/**
 * Environment configuration schema
 */
export const environmentSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  API_VERSION: z.string().default('1.0.0'),
  API_BASE_URL: z.string().url().optional(),
  
  // Database
  DATABASE_URL: z.string().url().optional(),
  
  // Auth
  VITE_STACK_PROJECT_ID: z.string().optional(),
  VITE_STACK_PUBLISHABLE_CLIENT_KEY: z.string().optional(),
  STACK_SECRET_SERVER_KEY: z.string().optional(),
  
  // External Services
  GEMINI_API_KEY: z.string().optional(),
  REPLICATE_API_TOKEN: z.string().optional(),
  
  // Storage
  B2_KEY_ID: z.string().optional(),
  B2_APPLICATION_KEY: z.string().optional(),
  B2_BUCKET_ID: z.string().optional(),
  B2_BUCKET_NAME: z.string().optional(),
  B2_DOWNLOAD_URL: z.string().url().optional(),
  
  // CORS
  CORS_ORIGIN: z.string().optional(),
  CORS_CREDENTIALS: z.string().optional(),
  
  // Rate Limiting
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(900000),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(100),
  
  // Logging
  LOG_LEVEL: z
    .enum(['error', 'warn', 'info', 'http', 'verbose', 'debug', 'silly'])
    .optional(),
  LOG_FORMAT: z.enum(['json', 'simple']).optional(),
});

export type Environment = z.infer<typeof environmentSchema>;

/**
 * Validate environment variables
 */
export function validateEnvironment(env: Record<string, unknown>): Environment {
  return environmentSchema.parse(env);
}

