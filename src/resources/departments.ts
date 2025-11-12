/**
 * Department resource for FinAut API client
 */

import { FinAutAPIClient } from '../client';
import { Department, ListParams, PaginatedResponse } from '../types';

/**
 * Handle department-related API operations
 */
export class DepartmentResource {
  private client: FinAutAPIClient;
  private endpoint = '/api/departments';

  constructor(client: FinAutAPIClient) {
    this.client = client;
  }

  /**
   * List all accessible departments
   */
  public async list(params?: ListParams): Promise<PaginatedResponse<Department>> {
    const queryParams: Record<string, any> = {};

    if (params?.page) queryParams.page = params.page;
    if (params?.limit) queryParams.limit = params.limit;
    if (params?.offset) queryParams.offset = params.offset;

    return this.client.get<PaginatedResponse<Department>>(`${this.endpoint}/`, {
      params: queryParams,
    });
  }

  /**
   * Get a specific department by ID
   */
  public async get(departmentId: number): Promise<Department> {
    return this.client.get<Department>(`${this.endpoint}/${departmentId}/`);
  }

  /**
   * Get list of franchise URLs for a department
   */
  public async getFranchises(departmentId: number): Promise<string[]> {
    const department = await this.get(departmentId);
    return department.franchises || [];
  }
}
