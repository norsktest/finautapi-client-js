/**
 * Example: Working with Exam Results
 *
 * This example demonstrates how to retrieve and work with exam/test results.
 */

import { FinAutAPIClient } from '../src';

async function main() {
  const client = new FinAutAPIClient({
    clientId: process.env.FINAUT_CLIENT_ID!,
    clientSecret: process.env.FINAUT_CLIENT_SECRET!,
  });

  const userSSN = '12345678901'; // Replace with actual SSN

  try {
    // Get all results for a specific user
    console.log('Getting exam results for user...\n');

    const userResults = await client.results.getUserResults(userSSN);

    console.log(`✓ Found ${userResults.length} exam results:\n`);

    userResults.forEach((result) => {
      const passed = result.passing_grade ? '✓ PASSED' : '✗ FAILED';
      console.log(`  ${result.assessment.name}:`);
      console.log(`    Status: ${passed}`);
      console.log(`    Score: ${result.percentage_score}%`);
      console.log(`    Date: ${new Date(result.datetime_finished).toLocaleDateString()}`);
      console.log(`    Attempt: ${result.attempt_number}\n`);
    });

    // Get recent results (last 30 days)
    console.log('Getting recent results from last 30 days...\n');

    const recentResults = await client.results.getRecentResults(30);

    console.log(`✓ Found ${recentResults.length} recent results\n`);

    // Get results from a specific date
    console.log('Getting results from 2024-01-01...\n');

    const resultsFromDate = await client.results.list({
      from_date: '2024-01-01',
      page: 1,
    });

    console.log(`✓ Found ${resultsFromDate.count} total results from that date\n`);

    // Get a specific result with detailed information
    if (userResults.length > 0) {
      const resultId = userResults[0].id;

      console.log(`Getting detailed information for result ${resultId}...\n`);

      const detailedResult = await client.results.get(resultId);

      console.log('✓ Detailed result:');
      console.log(`  Assessment: ${detailedResult.assessment.name}`);
      console.log(`  User: ${detailedResult.employee_alias || 'N/A'}`);
      console.log(`  Finished: ${detailedResult.datetime_finished}`);
      console.log(`  Score: ${detailedResult.percentage_score}%`);
      console.log(`  Passing: ${detailedResult.passing_grade ? 'Yes' : 'No'}`);

      if (detailedResult.topicresult_set && detailedResult.topicresult_set.length > 0) {
        console.log('\n  Topic Results:');
        detailedResult.topicresult_set.forEach((topic) => {
          console.log(`    - ${topic.topic}: ${topic.percentage}%`);
        });
      }

      if (detailedResult.assessment.modules && detailedResult.assessment.modules.length > 0) {
        console.log('\n  Modules:');
        detailedResult.assessment.modules.forEach((module) => {
          console.log(`    - ${module.name} (${module.code})`);
        });
      }
    }
  } catch (error) {
    console.error('Error:', error);
  }
}

main();
