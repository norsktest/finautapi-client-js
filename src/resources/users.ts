/**
 * User resource for FinAut API client
 */

import { FinAutAPIClient } from '../client';
import {
  User,
  UserCreateData,
  UserListParams,
  PaginatedResponse,
} from '../types';

/**
 * Handle user-related API operations
 */
export class UserResource {
  private client: FinAutAPIClient;
  private endpoint = '/api/user';

  constructor(client: FinAutAPIClient) {
    this.client = client;
  }

  /**
   * List users with optional filters
   */
  public async list(params?: UserListParams): Promise<PaginatedResponse<User>> {
    const queryParams: Record<string, any> = {};

    if (params?.persnr) queryParams.persnr = params.persnr;
    if (params?.encoded_userid) queryParams.encoded_userid = params.encoded_userid;
    if (params?.employee_alias) queryParams.employee_alias = params.employee_alias;
    if (params?.page) queryParams.page = params.page;
    if (params?.limit) queryParams.limit = params.limit;
    if (params?.offset) queryParams.offset = params.offset;

    return this.client.get<PaginatedResponse<User>>(`${this.endpoint}/`, {
      params: queryParams,
    });
  }

  /**
   * Get a specific user by ID
   */
  public async get(userId: number): Promise<User> {
    return this.client.get<User>(`${this.endpoint}/${userId}/`);
  }

  /**
   * Create a new user
   */
  public async create(userData: UserCreateData): Promise<User> {
    return this.client.post<User>(`${this.endpoint}/`, userData);
  }

  /**
   * Update an existing user (full update)
   */
  public async update(userId: number, userData: UserCreateData): Promise<User> {
    return this.client.put<User>(`${this.endpoint}/${userId}/`, userData);
  }

  /**
   * Partially update an existing user
   */
  public async partialUpdate(userId: number, userData: Partial<UserCreateData>): Promise<User> {
    return this.client.patch<User>(`${this.endpoint}/${userId}/`, userData);
  }

  /**
   * Search for a user by Norwegian SSN
   */
  public async searchByPersnr(persnr: string): Promise<User | null> {
    const result = await this.list({ persnr });
    return result.results.length > 0 ? result.results[0] : null;
  }

  /**
   * Search for a user by employee alias
   */
  public async searchByEmployeeAlias(alias: string): Promise<User | null> {
    const result = await this.list({ employee_alias: alias });
    return result.results.length > 0 ? result.results[0] : null;
  }

  /**
   * Search for a user by encoded user ID
   */
  public async searchByEncodedUserId(encodedUserId: string): Promise<User | null> {
    const result = await this.list({ encoded_userid: encodedUserId });
    return result.results.length > 0 ? result.results[0] : null;
  }
}
