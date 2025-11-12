/**
 * Company resource for FinAut API client
 */

import { FinAutAPIClient } from '../client';
import { Company, ListParams, PaginatedResponse } from '../types';

/**
 * Handle company-related API operations
 */
export class CompanyResource {
  private client: FinAutAPIClient;
  private endpoint = '/api/companies';

  constructor(client: FinAutAPIClient) {
    this.client = client;
  }

  /**
   * List all accessible companies
   */
  public async list(params?: ListParams): Promise<PaginatedResponse<Company>> {
    const queryParams: Record<string, any> = {};

    if (params?.page) queryParams.page = params.page;
    if (params?.limit) queryParams.limit = params.limit;
    if (params?.offset) queryParams.offset = params.offset;

    return this.client.get<PaginatedResponse<Company>>(`${this.endpoint}/`, {
      params: queryParams,
    });
  }

  /**
   * Get a specific company by ID
   */
  public async get(companyId: number): Promise<Company> {
    return this.client.get<Company>(`${this.endpoint}/${companyId}/`);
  }

  /**
   * Get list of department URLs for a company
   */
  public async getDepartments(companyId: number): Promise<string[]> {
    const company = await this.get(companyId);
    return company.departments || [];
  }
}
