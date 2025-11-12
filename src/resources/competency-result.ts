/**
 * CompetencyResult resource for FinAut API client
 */

import { FinAutAPIClient } from '../client';
import {
  CompetencyResult,
  CompetencyResultCreateData,
  ListParams,
  PaginatedResponse,
} from '../types';

/**
 * Handle competency result (course completion) API operations
 */
export class CompetencyResultResource {
  private client: FinAutAPIClient;
  private endpoint = '/api/competency_result';

  constructor(client: FinAutAPIClient) {
    this.client = client;
  }

  /**
   * List competency results with optional filters
   */
  public async list(
    params?: ListParams & { goal?: number }
  ): Promise<PaginatedResponse<CompetencyResult>> {
    const queryParams: Record<string, any> = {};

    if (params?.goal) queryParams.goal = params.goal;
    if (params?.page) queryParams.page = params.page;
    if (params?.limit) queryParams.limit = params.limit;
    if (params?.offset) queryParams.offset = params.offset;

    return this.client.get<PaginatedResponse<CompetencyResult>>(`${this.endpoint}/`, {
      params: queryParams,
    });
  }

  /**
   * Get a specific competency result by ID
   */
  public async get(resultId: number): Promise<CompetencyResult> {
    return this.client.get<CompetencyResult>(`${this.endpoint}/${resultId}/`);
  }

  /**
   * Create a new competency result (course completion record)
   */
  public async create(resultData: CompetencyResultCreateData): Promise<CompetencyResult> {
    return this.client.post<CompetencyResult>(`${this.endpoint}/`, resultData);
  }

  /**
   * Get competency results for a specific goal
   */
  public async getByGoal(goalId: number): Promise<CompetencyResult[]> {
    const response = await this.list({ goal: goalId });
    return response.results;
  }
}
