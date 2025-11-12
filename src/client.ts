/**
 * Main FinAut API client
 */

import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { OAuth2Handler, AuthHandler } from './auth';
import {
  FinAutAPIException,
  AuthenticationError,
  ValidationError,
  NotFoundError,
  PermissionDeniedError,
  ServerError,
  RateLimitError,
  ConnectionError,
} from './exceptions';
import { FinAutClientConfig } from './types';

// Import resource classes
import { UserResource } from './resources/users';
import { CompanyResource } from './resources/companies';
import { DepartmentResource } from './resources/departments';
import { UserStatusResource } from './resources/userstatus';
import { ResultResource } from './resources/results';
import { CompetencyResultResource } from './resources/competency-result';
import { EmploymentResource } from './resources/employment';

/**
 * Main client class for interacting with the FinAut API
 */
export class FinAutAPIClient {
  private httpClient: AxiosInstance;
  private authHandler: AuthHandler;
  private debug: boolean;

  // Resource handlers
  public users: UserResource;
  public companies: CompanyResource;
  public departments: DepartmentResource;
  public userstatus: UserStatusResource;
  public results: ResultResource;
  public competencyResults: CompetencyResultResource;
  public employment: EmploymentResource;

  constructor(config: FinAutClientConfig) {
    const host = config.host || process.env.FINAUT_API_HOST || 'https://api.norsktest.no';
    const timeout = config.timeout || 30000;
    // Note: verifySsl is available in config but not currently used
    // In Node.js, SSL verification should be configured via custom https agent if needed
    this.debug = config.debug || false;

    // Create HTTP client
    this.httpClient = axios.create({
      baseURL: host,
      timeout,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Setup authentication
    const clientId = config.clientId || process.env.FINAUT_CLIENT_ID;
    const clientSecret = config.clientSecret || process.env.FINAUT_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
      throw new AuthenticationError(
        'Client ID and Client Secret are required. ' +
        'Provide them via config or FINAUT_CLIENT_ID/FINAUT_CLIENT_SECRET environment variables.'
      );
    }

    this.authHandler = new OAuth2Handler(clientId, clientSecret, host, this.httpClient);

    // Initialize resource handlers
    this.users = new UserResource(this);
    this.companies = new CompanyResource(this);
    this.departments = new DepartmentResource(this);
    this.userstatus = new UserStatusResource(this);
    this.results = new ResultResource(this);
    this.competencyResults = new CompetencyResultResource(this);
    this.employment = new EmploymentResource(this);
  }

  /**
   * Test connection to the API
   */
  public async testConnection(): Promise<boolean> {
    try {
      await this.get('/api/');
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Make a GET request
   */
  public async get<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return this.request<T>('GET', url, config);
  }

  /**
   * Make a POST request
   */
  public async post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    return this.request<T>('POST', url, { ...config, data });
  }

  /**
   * Make a PUT request
   */
  public async put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    return this.request<T>('PUT', url, { ...config, data });
  }

  /**
   * Make a PATCH request
   */
  public async patch<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    return this.request<T>('PATCH', url, { ...config, data });
  }

  /**
   * Make a DELETE request
   */
  public async delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return this.request<T>('DELETE', url, config);
  }

  /**
   * Make an HTTP request with authentication
   */
  private async request<T = any>(
    method: string,
    url: string,
    config?: AxiosRequestConfig
  ): Promise<T> {
    try {
      // Get auth headers
      const authHeaders = await this.authHandler.getHeaders();

      // Merge headers
      const headers = {
        ...config?.headers,
        ...authHeaders,
      };

      // Make request
      const requestConfig: AxiosRequestConfig = {
        ...config,
        method,
        url,
        headers,
      };

      if (this.debug) {
        console.log(`[FinAut API] ${method} ${url}`);
        if (config?.params) {
          console.log('[FinAut API] Params:', JSON.stringify(config.params, null, 2));
        }
        if (config?.data) {
          console.log('[FinAut API] Data:', JSON.stringify(config.data, null, 2));
        }
      }

      const response: AxiosResponse<T> = await this.httpClient.request<T>(requestConfig);

      if (this.debug) {
        console.log(`[FinAut API] Response status: ${response.status}`);
        const responseData = JSON.stringify(response.data, null, 2);
        const truncatedData = responseData.length > 1750
          ? responseData.substring(0, 1750) + '...'
          : responseData;
        console.log('[FinAut API] Response data:', truncatedData);
      }

      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        this.handleResponseErrors(error.response);
      }
      throw new ConnectionError('Failed to connect to API');
    }
  }

  /**
   * Handle HTTP error responses
   */
  private handleResponseErrors(response?: AxiosResponse): never {
    if (!response) {
      throw new ConnectionError('No response from server');
    }

    const status = response.status;
    const data = response.data;
    const message = data?.detail || data?.error || data?.message || `HTTP ${status} error`;

    switch (status) {
      case 400:
        throw new ValidationError(message, response, status);
      case 401:
        throw new AuthenticationError(message, response);
      case 403:
        throw new PermissionDeniedError(message, response);
      case 404:
        throw new NotFoundError(message, response);
      case 409:
      case 422:
      case 424:
        throw new ValidationError(message, response, status);
      case 429:
        const retryAfter = response.headers['retry-after']
          ? parseInt(response.headers['retry-after'])
          : undefined;
        throw new RateLimitError(message, response, retryAfter);
      case 500:
      case 502:
      case 503:
      case 504:
        throw new ServerError(message, response, status);
      default:
        throw new FinAutAPIException(message, response, status);
    }
  }

  /**
   * Extract numeric ID from API URL
   * Example: "https://api.norsktest.no/user/123/" -> 123
   */
  public static extractIdFromUrl(url: string): number | null {
    const match = url.match(/\/(\d+)\/?$/);
    return match ? parseInt(match[1]) : null;
  }
}
