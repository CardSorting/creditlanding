/**
 * Service Registrations
 * Centralized service registration metadata
 * Single source of truth for all service definitions
 * 
 * Now uses declarative ServiceModuleRegistry for maximum maintainability
 */

import { buildAllServiceRegistrations } from './ServiceRegistrationBuilder';

/**
 * All service registrations
 * Automatically generated from ServiceModuleRegistry
 * This provides a single source of truth with minimal boilerplate
 */
export const ServiceRegistrations = buildAllServiceRegistrations();

