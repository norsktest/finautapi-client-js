/**
 * Example: Basic Authentication and Connection Test
 *
 * This example demonstrates how to initialize the FinAut API client
 * and verify the connection.
 */

import { FinAutAPIClient } from '../src';

async function main() {
  // Initialize the client with credentials
  const client = new FinAutAPIClient({
    clientId: process.env.FINAUT_CLIENT_ID || 'your-client-id',
    clientSecret: process.env.FINAUT_CLIENT_SECRET || 'your-client-secret',
    host: process.env.FINAUT_API_HOST || 'https://api.norsktest.no',
    debug: true, // Enable debug logging to see requests/responses
  });

  console.log('Testing connection to FinAut API...\n');

  try {
    // Test the connection
    const isConnected = await client.testConnection();

    if (isConnected) {
      console.log('✓ Successfully connected to FinAut API');
    } else {
      console.log('✗ Failed to connect to FinAut API');
    }
  } catch (error) {
    console.error('Error connecting to API:', error);
  }
}

main();
