/**
 * Example: List and Search Users
 *
 * This example demonstrates various ways to search and filter users.
 */

import { FinAutAPIClient } from '../src';

async function main() {
  const client = new FinAutAPIClient({
    clientId: process.env.FINAUT_CLIENT_ID!,
    clientSecret: process.env.FINAUT_CLIENT_SECRET!,
  });

  try {
    console.log('Listing all users...\n');

    // List all users (paginated)
    const allUsers = await client.users.list({ page: 1 });
    console.log(`✓ Found ${allUsers.count} total users`);
    console.log(`  Showing ${allUsers.results.length} users on this page\n`);

    // Display first few users
    allUsers.results.slice(0, 3).forEach((user) => {
      console.log(`  - ${user.first_name} ${user.last_name} (${user.email})`);
    });

    console.log('\n---\n');

    // Search by Norwegian SSN
    console.log('Searching by SSN...\n');
    const userBySSN = await client.users.searchByPersnr('12345678901');

    if (userBySSN) {
      console.log('✓ User found by SSN:');
      console.log(`  Name: ${userBySSN.first_name} ${userBySSN.last_name}`);
      console.log(`  Email: ${userBySSN.email}\n`);
    } else {
      console.log('✗ No user found with that SSN\n');
    }

    // Search by employee alias
    console.log('Searching by employee alias...\n');
    const userByAlias = await client.users.searchByEmployeeAlias('JDOE001');

    if (userByAlias) {
      console.log('✓ User found by alias:');
      console.log(`  Name: ${userByAlias.first_name} ${userByAlias.last_name}`);
      console.log(`  Alias: ${userByAlias.employee_alias}\n`);
    } else {
      console.log('✗ No user found with that alias\n');
    }

    // List companies
    console.log('Listing companies...\n');
    const companies = await client.companies.list();
    console.log(`✓ Found ${companies.count} companies\n`);

    companies.results.slice(0, 3).forEach((company) => {
      console.log(`  - ${company.name}`);
    });

    // List departments
    console.log('\nListing departments...\n');
    const departments = await client.departments.list();
    console.log(`✓ Found ${departments.count} departments\n`);

    departments.results.slice(0, 3).forEach((dept) => {
      console.log(`  - ${dept.name}`);
    });
  } catch (error) {
    console.error('Error:', error);
  }
}

main();
