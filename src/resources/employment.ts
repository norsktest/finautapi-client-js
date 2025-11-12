/**
 * Employment resource for FinAut API client
 */

import { FinAutAPIClient } from '../client';
import { Employment, ListParams, PaginatedResponse } from '../types';

/**
 * Handle employment-related API operations
 */
export class EmploymentResource {
  private client: FinAutAPIClient;
  private endpoint = '/api/employment';

  constructor(client: FinAutAPIClient) {
    this.client = client;
  }

  /**
   * List employment records
   */
  public async list(params?: ListParams): Promise<PaginatedResponse<Employment>> {
    const queryParams: Record<string, any> = {};

    if (params?.page) queryParams.page = params.page;
    if (params?.limit) queryParams.limit = params.limit;
    if (params?.offset) queryParams.offset = params.offset;

    return this.client.get<PaginatedResponse<Employment>>(`${this.endpoint}/`, {
      params: queryParams,
    });
  }

  /**
   * Get a specific employment record by ID
   */
  public async get(employmentId: number): Promise<Employment> {
    return this.client.get<Employment>(`${this.endpoint}/${employmentId}/`);
  }
}
