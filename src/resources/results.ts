/**
 * Results resource for FinAut API client
 */

import { FinAutAPIClient } from '../client';
import { Result, ResultsListParams, PaginatedResponse } from '../types';

/**
 * Handle exam/test result-related API operations
 */
export class ResultResource {
  private client: FinAutAPIClient;
  private endpoint = '/api/results';

  constructor(client: FinAutAPIClient) {
    this.client = client;
  }

  /**
   * List results with required filters
   * Note: Either persnr or from_date must be provided
   */
  public async list(params: ResultsListParams): Promise<PaginatedResponse<Result>> {
    if (!params.persnr && !params.from_date) {
      throw new Error('Either persnr or from_date parameter is required');
    }

    const queryParams: Record<string, any> = {};

    if (params.persnr) queryParams.persnr = params.persnr;
    if (params.from_date) queryParams.from_date = params.from_date;
    if (params.page) queryParams.page = params.page;
    if (params.limit) queryParams.limit = params.limit;
    if (params.offset) queryParams.offset = params.offset;

    return this.client.get<PaginatedResponse<Result>>(`${this.endpoint}/`, {
      params: queryParams,
    });
  }

  /**
   * Get a specific result by ID
   */
  public async get(resultId: number): Promise<Result> {
    return this.client.get<Result>(`${this.endpoint}/${resultId}/`);
  }

  /**
   * Get results for a specific user by their Norwegian SSN
   */
  public async getUserResults(persnr: string): Promise<Result[]> {
    const response = await this.list({ persnr });
    return response.results;
  }

  /**
   * Get recent results from the last N days
   */
  public async getRecentResults(days: number = 30): Promise<Result[]> {
    const date = new Date();
    date.setDate(date.getDate() - days);
    const fromDate = date.toISOString().split('T')[0];

    const response = await this.list({ from_date: fromDate });
    return response.results;
  }
}
