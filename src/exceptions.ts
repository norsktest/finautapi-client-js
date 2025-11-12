/**
 * Custom exception classes for the FinAut API client
 */

import { AxiosResponse } from 'axios';

/**
 * Base exception for all FinAut API errors
 */
export class FinAutAPIException extends Error {
  public statusCode?: number;
  public response?: AxiosResponse;

  constructor(message: string, response?: AxiosResponse, statusCode?: number) {
    super(message);
    this.name = 'FinAutAPIException';
    this.statusCode = statusCode;
    this.response = response;
    Object.setPrototypeOf(this, FinAutAPIException.prototype);
  }
}

/**
 * Raised when authentication fails (401)
 */
export class AuthenticationError extends FinAutAPIException {
  constructor(message: string, response?: AxiosResponse) {
    super(message, response, 401);
    this.name = 'AuthenticationError';
    Object.setPrototypeOf(this, AuthenticationError.prototype);
  }
}

/**
 * Raised when validation fails (400, 422)
 */
export class ValidationError extends FinAutAPIException {
  constructor(message: string, response?: AxiosResponse, statusCode?: number) {
    super(message, response, statusCode || 400);
    this.name = 'ValidationError';
    Object.setPrototypeOf(this, ValidationError.prototype);
  }
}

/**
 * Raised when a resource is not found (404)
 */
export class NotFoundError extends FinAutAPIException {
  constructor(message: string, response?: AxiosResponse) {
    super(message, response, 404);
    this.name = 'NotFoundError';
    Object.setPrototypeOf(this, NotFoundError.prototype);
  }
}

/**
 * Raised when permission is denied (403)
 */
export class PermissionDeniedError extends FinAutAPIException {
  constructor(message: string, response?: AxiosResponse) {
    super(message, response, 403);
    this.name = 'PermissionDeniedError';
    Object.setPrototypeOf(this, PermissionDeniedError.prototype);
  }
}

/**
 * Raised when the server returns a 5xx error
 */
export class ServerError extends FinAutAPIException {
  constructor(message: string, response?: AxiosResponse, statusCode?: number) {
    super(message, response, statusCode || 500);
    this.name = 'ServerError';
    Object.setPrototypeOf(this, ServerError.prototype);
  }
}

/**
 * Raised when rate limit is exceeded (429)
 */
export class RateLimitError extends FinAutAPIException {
  public retryAfter?: number;

  constructor(message: string, response?: AxiosResponse, retryAfter?: number) {
    super(message, response, 429);
    this.name = 'RateLimitError';
    this.retryAfter = retryAfter;
    Object.setPrototypeOf(this, RateLimitError.prototype);
  }
}

/**
 * Raised when a webhook-related error occurs
 */
export class WebhookError extends FinAutAPIException {
  constructor(message: string, response?: AxiosResponse) {
    super(message, response);
    this.name = 'WebhookError';
    Object.setPrototypeOf(this, WebhookError.prototype);
  }
}

/**
 * Raised when connection to the API fails
 */
export class ConnectionError extends FinAutAPIException {
  constructor(message: string) {
    super(message);
    this.name = 'ConnectionError';
    Object.setPrototypeOf(this, ConnectionError.prototype);
  }
}
