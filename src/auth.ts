/**
 * Authentication handlers for FinAut API
 */

import axios, { AxiosInstance } from 'axios';
import { AuthenticationError } from './exceptions';
import { TokenResponse } from './types';

/**
 * Base authentication handler interface
 */
export interface AuthHandler {
  getHeaders(): Promise<Record<string, string>>;
}

/**
 * OAuth2 authentication handler with automatic token refresh
 */
export class OAuth2Handler implements AuthHandler {
  private clientId: string;
  private clientSecret: string;
  private tokenUrl: string;
  private httpClient: AxiosInstance;
  private accessToken: string | null = null;
  private tokenExpiresAt: number = 0;
  private readonly tokenBufferSeconds = 60; // Refresh 60 seconds before expiry

  constructor(
    clientId: string,
    clientSecret: string,
    host: string,
    httpClient: AxiosInstance
  ) {
    this.clientId = clientId;
    this.clientSecret = clientSecret;
    this.tokenUrl = `${host}/token/`;
    this.httpClient = httpClient;
  }

  /**
   * Get valid access token, refreshing if necessary
   */
  public async getAccessToken(): Promise<string> {
    const now = Math.floor(Date.now() / 1000);

    if (!this.accessToken || now >= this.tokenExpiresAt - this.tokenBufferSeconds) {
      await this.refreshToken();
    }

    return this.accessToken!;
  }

  /**
   * Get authorization headers
   */
  public async getHeaders(): Promise<Record<string, string>> {
    const token = await this.getAccessToken();
    return {
      Authorization: `Bearer ${token}`,
    };
  }

  /**
   * Force token refresh
   */
  public invalidateToken(): void {
    this.accessToken = null;
    this.tokenExpiresAt = 0;
  }

  /**
   * Refresh the access token from the API
   */
  private async refreshToken(): Promise<void> {
    try {
      const response = await this.httpClient.post<TokenResponse>(
        this.tokenUrl,
        new URLSearchParams({
          grant_type: 'client_credentials',
          client_id: this.clientId,
          client_secret: this.clientSecret,
        }),
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        }
      );

      if (!response.data.access_token) {
        throw new AuthenticationError('No access token in response');
      }

      this.accessToken = response.data.access_token;
      const expiresIn = response.data.expires_in || 3600;
      this.tokenExpiresAt = Math.floor(Date.now() / 1000) + expiresIn;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const message = error.response?.data?.error_description ||
                       error.response?.data?.detail ||
                       'Failed to obtain access token';
        throw new AuthenticationError(message, error.response);
      }
      throw new AuthenticationError('Failed to obtain access token');
    }
  }
}

/**
 * Basic authentication handler (for development/testing)
 */
export class BasicAuthHandler implements AuthHandler {
  private username: string;
  private password: string;

  constructor(username: string, password: string) {
    this.username = username;
    this.password = password;
  }

  /**
   * Get authorization headers with Basic auth
   */
  public async getHeaders(): Promise<Record<string, string>> {
    const credentials = Buffer.from(`${this.username}:${this.password}`).toString('base64');
    return {
      Authorization: `Basic ${credentials}`,
    };
  }
}
