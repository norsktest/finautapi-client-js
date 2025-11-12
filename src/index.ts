/**
 * FinAut API Client for Node.js/TypeScript
 *
 * A TypeScript client library for interacting with the FinAut API.
 */

// Main client
export { FinAutAPIClient } from './client';

// Authentication handlers
export { OAuth2Handler, BasicAuthHandler, AuthHandler } from './auth';

// Exception classes
export {
  FinAutAPIException,
  AuthenticationError,
  ValidationError,
  NotFoundError,
  PermissionDeniedError,
  ServerError,
  RateLimitError,
  WebhookError,
  ConnectionError,
} from './exceptions';

// Type definitions
export * from './types';

// Resource classes (for advanced usage)
export { UserResource } from './resources/users';
export { CompanyResource } from './resources/companies';
export { DepartmentResource } from './resources/departments';
export { UserStatusResource } from './resources/userstatus';
export { ResultResource } from './resources/results';
export { CompetencyResultResource } from './resources/competency-result';
export { EmploymentResource } from './resources/employment';

// Utilities
export { generateTestPersnrs, getTestPersnr, isValid as isValidPersnr } from './utils/persnr';
