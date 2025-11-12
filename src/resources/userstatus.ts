/**
 * UserStatus resource for FinAut API client
 */

import { FinAutAPIClient } from '../client';
import {
  UserStatus,
  UserStatusCreateData,
  UserStatusListParams,
  LatestUserStatusParams,
  PaginatedResponse,
} from '../types';

/**
 * Handle user status-related API operations
 */
export class UserStatusResource {
  private client: FinAutAPIClient;
  private endpoint = 'userstatus';
  private latestEndpoint = 'latestuserstatus';

  constructor(client: FinAutAPIClient) {
    this.client = client;
  }

  /**
   * List user statuses with optional filters
   */
  public async list(params?: UserStatusListParams): Promise<PaginatedResponse<UserStatus>> {
    const queryParams: Record<string, any> = {};

    if (params?.persnr) queryParams.persnr = params.persnr;
    if (params?.from_date) queryParams.from_date = params.from_date;
    if (params?.page) queryParams.page = params.page;
    if (params?.limit) queryParams.limit = params.limit;
    if (params?.offset) queryParams.offset = params.offset;

    return this.client.get<PaginatedResponse<UserStatus>>(`${this.endpoint}/`, {
      params: queryParams,
    });
  }

  /**
   * Get a specific user status by ID
   */
  public async get(statusId: number): Promise<UserStatus> {
    return this.client.get<UserStatus>(`${this.endpoint}/${statusId}/`);
  }

  /**
   * Create a new user status
   */
  public async create(statusData: UserStatusCreateData): Promise<UserStatus> {
    return this.client.post<UserStatus>(`${this.endpoint}/`, statusData);
  }

  /**
   * Set a user's status to inactive (hvilende) in an authorization scheme
   */
  public async setInactive(
    userId: number,
    appname: string,
    reason: string,
    statusSetById: number,
    statusDate?: string,
    comment?: string
  ): Promise<UserStatus> {
    const data: UserStatusCreateData = {
      user: `${this.client.apiUrl}user/${userId}/`,
      appname,
      status: 'hvilende',
      reason,
      status_set_by: `${this.client.apiUrl}user/${statusSetById}/`,
      status_date: statusDate || new Date().toISOString().split('T')[0],
      comment,
    };

    return this.create(data);
  }

  /**
   * Set a user's status to withdrawn (utmeldt) from an authorization scheme
   */
  public async setWithdrawn(
    userId: number,
    appname: string,
    reason: string,
    statusSetById: number,
    statusDate?: string,
    comment?: string
  ): Promise<UserStatus> {
    const data: UserStatusCreateData = {
      user: `${this.client.apiUrl}user/${userId}/`,
      appname,
      status: 'utmeldt',
      reason,
      status_set_by: `${this.client.apiUrl}user/${statusSetById}/`,
      status_date: statusDate || new Date().toISOString().split('T')[0],
      comment,
    };

    return this.create(data);
  }

  /**
   * Get the latest user status for a specific user and app
   */
  public async getLatest(params: LatestUserStatusParams): Promise<UserStatus> {
    return this.client.get<UserStatus>(`${this.latestEndpoint}/`, {
      params: {
        persnr: params.persnr,
        appname: params.appname,
      },
    });
  }
}
