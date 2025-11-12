/**
 * Example: Create and Manage Users
 *
 * This example shows how to create, update, and retrieve users.
 */

import { FinAutAPIClient, ValidationError, getTestPersnr } from '../src';

async function main() {
  const client = new FinAutAPIClient({
    clientId: process.env.FINAUT_CLIENT_ID!,
    clientSecret: process.env.FINAUT_CLIENT_SECRET!,
    debug: true,
  });

  try {
    console.log('Creating a new user...\n');

    // Generate a valid test Norwegian SSN (D-number)
    const testPersnr = getTestPersnr();
    console.log(`Using test SSN: ${testPersnr}\n`);

    // Create a new user
    const newUser = await client.users.create({
      persnr: testPersnr, // Valid Norwegian SSN/D-number for testing
      first_name: 'Test',
      last_name: 'Testesen',
      email: 'test.bruker@example.com',
      employee_alias: 'EMP001',
      region: 'Oslo',
      cell_phone: '12345678', // Max 8 digits (no country code)
      newsalert: true,
      userroles: [`${client.apiUrl}userrole/afr_ka/`], // AFR Kandidat role
      work_for: {
        department: `${client.apiUrl}departments/2266/`, // Testavdeling
        company: `${client.apiUrl}companies/2265/`, // Testfirma
        // franchise: `${client.apiUrl}franchises/123/`, // Optional
      },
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
      console.log("VALIDATION ERROR", JSON.stringify(error?.response?.data, null, 2));
      console.error('Status code:', error.statusCode);
    } else {
      console.error('Error:', error);
    }
  }
}

main();
