/**
 * Example: Competency Tracking (Course Completions)
 *
 * This example shows how to track and record course completions
 * and competency results from external LMS systems.
 */

import { FinAutAPIClient } from '../src';

async function main() {
  const client = new FinAutAPIClient({
    clientId: process.env.FINAUT_CLIENT_ID!,
    clientSecret: process.env.FINAUT_CLIENT_SECRET!,
  });

  try {
    // List all competency results
    console.log('Listing competency results...\n');

    const allResults = await client.competencyResults.list({ page: 1 });

    console.log(`✓ Found ${allResults.count} total competency results`);
    console.log(`  Showing ${allResults.results.length} on this page\n`);

    // Display first few results
    allResults.results.slice(0, 3).forEach((result) => {
      console.log(`  - ${result.courseinfo}`);
      console.log(`    Completed: ${result.finished}`);
      console.log(`    Points: ${result.value}`);
      console.log(`    System: ${result.external_system || 'Manual'}\n`);
    });

    // Get results for a specific goal
    const goalId = 1; // Replace with actual goal ID
    console.log(`Getting results for goal ${goalId}...\n`);

    const goalResults = await client.competencyResults.getByGoal(goalId);

    console.log(`✓ Found ${goalResults.length} completions for this goal\n`);

    // Create a new competency result (record course completion)
    console.log('Recording a new course completion...\n');

    const newResult = await client.competencyResults.create({
      user: 'encrypted-user-id', // Use encoded_userid from user object
      goal: goalId,
      finished: new Date().toISOString().split('T')[0], // Today's date
      courseinfo: 'Ethics and Good Practice Course 2024',
      content_responsible: 'John Instructor',
      value: 10.0, // Points awarded
      external_system: 'Moodle', // LMS system name
      external_id: 'course-456', // Course ID in external system
      reward_type: 1, // Replace with actual reward type ID
    });

    console.log('✓ Course completion recorded:');
    console.log(`  ID: ${newResult.id}`);
    console.log(`  Course: ${newResult.courseinfo}`);
    console.log(`  Completed: ${newResult.finished}`);
    console.log(`  Points: ${newResult.value}`);
    console.log(`  External System: ${newResult.external_system}\n`);

    // Get the created result
    const retrievedResult = await client.competencyResults.get(newResult.id);

    console.log('✓ Retrieved result:');
    console.log(`  Course: ${retrievedResult.courseinfo}`);
    console.log(`  User: ${retrievedResult.user}`);
    console.log(`  Goal: ${retrievedResult.goal}`);

    // This completion may trigger a webhook notification
    // if webhooks are configured for the CompetencyResult model
    console.log('\nNote: If webhooks are configured, a notification has been sent.');
  } catch (error) {
    console.error('Error:', error);
  }
}

main();
