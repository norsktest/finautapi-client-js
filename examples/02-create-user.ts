/**
 * Example: Create and Manage Users
 *
 * This example shows how to create, update, and retrieve users.
 */

import { FinAutAPIClient, ValidationError } from '../src';

async function main() {
  const client = new FinAutAPIClient({
    clientId: process.env.FINAUT_CLIENT_ID!,
    clientSecret: process.env.FINAUT_CLIENT_SECRET!,
  });

  try {
    console.log('Creating a new user...\n');

    // Create a new user
    const newUser = await client.users.create({
      persnr: '12345678901', // Norwegian SSN
      first_name: 'John',
      last_name: 'Doe',
      email: 'john.doe@example.com',
      employee_alias: 'JDOE001',
      region: 'Oslo',
      cell_phone: '+4712345678',
      newsalert: true,
      userroles: ['/api/userrole/1/'], // Replace with actual role URLs
      work_for: '/api/employment/1/', // Replace with actual employment URL
    });

    console.log('✓ User created successfully:');
    console.log(`  ID: ${newUser.id}`);
    console.log(`  Name: ${newUser.first_name} ${newUser.last_name}`);
    console.log(`  Email: ${newUser.email}`);
    console.log(`  Encoded User ID: ${newUser.encoded_userid}\n`);

    // Get the user ID from the URL
    const userId = FinAutAPIClient.extractIdFromUrl(newUser.id);

    if (userId) {
      // Update the user's email
      console.log('Updating user email...\n');

      const updatedUser = await client.users.partialUpdate(userId, {
        email: 'john.doe.updated@example.com',
      });

      console.log('✓ User updated successfully:');
      console.log(`  New email: ${updatedUser.email}\n`);

      // Retrieve the user
      console.log('Retrieving user...\n');

      const retrievedUser = await client.users.get(userId);
      console.log('✓ User retrieved:');
      console.log(`  Name: ${retrievedUser.first_name} ${retrievedUser.last_name}`);
      console.log(`  Email: ${retrievedUser.email}`);
    }
  } catch (error) {
    if (error instanceof ValidationError) {
      console.error('Validation error:', error.message);
      console.error('Status code:', error.statusCode);
    } else {
      console.error('Error:', error);
    }
  }
}

main();
