/**
 * Example: Manage User Status
 *
 * This example shows how to manage user statuses in authorization schemes.
 */

import { FinAutAPIClient } from '../src';

async function main() {
  const client = new FinAutAPIClient({
    clientId: process.env.FINAUT_CLIENT_ID!,
    clientSecret: process.env.FINAUT_CLIENT_SECRET!,
  });

  const userId = 123; // Replace with actual user ID
  const managerId = 456; // Replace with actual manager ID
  const appname = 'afr'; // Authorization scheme (afr, gos, krd, etc.)
  const userSSN = '12345678901'; // Replace with actual SSN

  try {
    // Get latest status for a user in a specific scheme
    console.log(`Getting latest status for user in ${appname}...\n`);

    const latestStatus = await client.userstatus.getLatest({
      persnr: userSSN,
      appname: appname,
    });

    console.log('✓ Latest status:');
    console.log(`  Status: ${latestStatus.status}`);
    console.log(`  Reason: ${latestStatus.reason}`);
    console.log(`  Date: ${latestStatus.status_date}\n`);

    // Set user as inactive (hvilende)
    console.log('Setting user as inactive (hvilende)...\n');

    const inactiveStatus = await client.userstatus.setInactive(
      userId,
      appname,
      'hperm', // Reason code: Leave (permission)
      managerId,
      new Date().toISOString().split('T')[0], // Today's date
      'User taking temporary leave'
    );

    console.log('✓ User status updated to inactive:');
    console.log(`  Status: ${inactiveStatus.status}`);
    console.log(`  Reason: ${inactiveStatus.reason}`);
    console.log(`  Set by: ${inactiveStatus.status_set_by}\n`);

    // List all status changes for a user
    console.log('Listing all status changes...\n');

    const statusHistory = await client.userstatus.list({
      persnr: userSSN,
      from_date: '2024-01-01',
    });

    console.log(`✓ Found ${statusHistory.count} status changes:\n`);

    statusHistory.results.forEach((status) => {
      console.log(`  ${status.status_date}: ${status.status} (${status.reason})`);
    });

    // Set user as withdrawn (utmeldt)
    console.log('\nSetting user as withdrawn (utmeldt)...\n');

    const withdrawnStatus = await client.userstatus.setWithdrawn(
      userId,
      appname,
      'rs', // Reason code: Advisor quit
      managerId
    );

    console.log('✓ User status updated to withdrawn:');
    console.log(`  Status: ${withdrawnStatus.status}`);
    console.log(`  Reason: ${withdrawnStatus.reason}`);
  } catch (error) {
    console.error('Error:', error);
  }
}

main();
