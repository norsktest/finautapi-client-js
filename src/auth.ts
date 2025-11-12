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
  private debug: boolean;

  constructor(
    clientId: string,
    clientSecret: string,
    host: string,
    httpClient: AxiosInstance,
    debug: boolean = false
  ) {
    this.clientId = clientId;
    this.clientSecret = clientSecret;
    this.tokenUrl = `${host}/o/token/`;
    this.httpClient = httpClient;
    this.debug = debug;
  }

  /**
   * Get valid access token, refreshing if necessary
   */
  public async getAccessToken(): Promise<string> {
    const now = Math.floor(Date.now() / 1000);

    if (!this.accessToken || now >= this.tokenExpiresAt - this.tokenBufferSeconds) {
      if (this.debug) {
        if (!this.accessToken) {
          console.log('[FinAut Auth] No access token available, refreshing...');
        } else {
          const time_until_expiry = this.tokenExpiresAt - now;
          console.log(`[FinAut Auth] Token expires in ${time_until_expiry}s (buffer: ${this.tokenBufferSeconds}s), refreshing...`);
        }
      }
      await this.refreshToken();
    } else if (this.debug) {
      const time_until_expiry = this.tokenExpiresAt - now;
      console.log(`[FinAut Auth] Using existing token (expires in ${time_until_expiry}s)`);
    }

    return this.accessToken!;
  }

  /**
   * Get authorization headers
   */
  public async getHeaders(): Promise<Record<string, string>> {
    const token = await this.getAccessToken();
    if (this.debug) {
      const token_preview = token.substring(0, 20) + '...';
      console.log(`[FinAut Auth] Generating headers with token: ${token_preview}`);
    }
    return {
      Authorization: `Bearer ${token}`,
    };
  }

  /**
   * Force token refresh
   */
  public invalidateToken(): void {
    if (this.debug) {
      console.log('[FinAut Auth] Invalidating token');
    }
    this.accessToken = null;
    this.tokenExpiresAt = 0;
  }

  /**
   * Refresh the access token from the API
   */
  private async refreshToken(): Promise<void> {
    try {
      if (this.debug) {
        console.log(`[FinAut Auth] Requesting new token from ${this.tokenUrl}`);
      }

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
        if (this.debug) {
          console.error('[FinAut Auth] No access token in response');
        }
        throw new AuthenticationError('No access token in response');
      }

      this.accessToken = response.data.access_token;
      const expiresIn = response.data.expires_in || 3600;
      this.tokenExpiresAt = Math.floor(Date.now() / 1000) + expiresIn;

      if (this.debug && this.accessToken) {
        const token_preview = this.accessToken.substring(0, 20) + '...';
        const expiry_time = new Date(this.tokenExpiresAt * 1000).toISOString();
        console.log(`[FinAut Auth] Token refreshed successfully`);
        console.log(`[FinAut Auth] Token preview: ${token_preview}`);
        console.log(`[FinAut Auth] Token expires in ${expiresIn}s (at ${expiry_time})`);
      }
    } catch (error: unknown) {
      if (this.debug) {
        if (axios.isAxiosError(error)) {
          const status = error.response?.status;
          const status_text = error.response?.statusText;
          const error_data = error.response?.data;
          console.error(`[FinAut Auth] Token refresh failed: ${status} ${status_text}`);
          if (error_data) {
            console.error(`[FinAut Auth] Error details:`, JSON.stringify(error_data, null, 2));
          }
        } else {
          console.error('[FinAut Auth] Token refresh failed:', error);
        }
      }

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
  private debug: boolean;

  constructor(username: string, password: string, debug: boolean = false) {
    this.username = username;
    this.password = password;
    this.debug = debug;
  }

  /**
   * Get authorization headers with Basic auth
   */
  public async getHeaders(): Promise<Record<string, string>> {
    if (this.debug) {
      console.log(`[FinAut Auth] Generating Basic auth headers for user: ${this.username}`);
    }
    const credentials = Buffer.from(`${this.username}:${this.password}`).toString('base64');
    return {
      Authorization: `Basic ${credentials}`,
    };
  }
}
