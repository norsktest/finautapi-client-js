
# 🚧 FinAut API Client for Node.js
(Work in progress)

[![npm version](https://badge.fury.io/js/@norsktest%2Ffinautapi-client.svg)](https://www.npmjs.com/package/@norsktest/finautapi-client)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

A TypeScript/Node.js client library for interacting with the FinAut API, which manages Norwegian authorization and certification systems.

## Features

- **Full TypeScript support** with comprehensive type definitions
- **OAuth2 authentication** with automatic token refresh
- **Resource-based API** for clean, intuitive code
- **Comprehensive error handling** with specific exception types
- **Full API coverage** including users, companies, departments, results, and more
- **Async/await** support throughout
- **Automatic pagination** handling

## Installation

Using pnpm (recommended):

```bash
pnpm add @norsktest/finautapi-client
```

Using npm:

```bash
npm install @norsktest/finautapi-client
```

Using yarn:

```bash
yarn add @norsktest/finautapi-client
```

## Quick Start

```typescript
import { FinAutAPIClient } from '@norsktest/finautapi-client';

// Initialize the client
const client = new FinAutAPIClient({
  clientId: 'your-client-id',
  clientSecret: 'your-client-secret',
  host: 'https://api.norsktest.no', // Optional, defaults to production
  debug: false, // Optional, enables request/response logging
});

// Test the connection
const isConnected = await client.testConnection();
console.log('Connected:', isConnected);

// List users
const users = await client.users.list();
console.log('Users:', users.results);

// Get a specific user
const user = await client.users.get(123);
console.log('User:', user);

// Search by Norwegian SSN
const userBySSN = await client.users.searchByPersnr('12345678901');
```

## Configuration

The client can be configured via constructor options or environment variables:

### Constructor Options

```typescript
const client = new FinAutAPIClient({
  clientId: 'your-client-id',      // Required (or via FINAUT_CLIENT_ID env var)
  clientSecret: 'your-client-secret', // Required (or via FINAUT_CLIENT_SECRET env var)
  host: 'https://api.norsktest.no',  // Optional, defaults to production API
  timeout: 30000,                     // Optional, request timeout in ms (default: 30000)
  verifySsl: true,                    // Optional, verify SSL certificates (default: true)
  debug: false,                       // Optional, enable debug logging (default: false)
});
```

### Environment Variables

```bash
export FINAUT_CLIENT_ID=your-client-id
export FINAUT_CLIENT_SECRET=your-client-secret
export FINAUT_API_HOST=https://api.norsktest.no
```

## API Resources

### Users

Manage users (advisors/staff) in the FinAut system.

```typescript
// List users with optional filters
const users = await client.users.list({
  persnr: '12345678901',      // Filter by Norwegian SSN
  employee_alias: 'EMP001',   // Filter by employee alias
  page: 1,                     // Pagination
});

// Get a specific user
const user = await client.users.get(userId);

// Create a new user
const newUser = await client.users.create({
  persnr: '55110094247', // Valid Norwegian SSN/D-number
  first_name: 'Test',
  last_name: 'Testesen',
  email: 'test.bruker@example.com',
  employee_alias: 'EMP001',
  cell_phone: '12345678', // Max 8 digits
  userroles: [`${client.apiUrl}userrole/afr_ka/`], // Full URL required
  work_for: {
    department: `${client.apiUrl}departments/2266/`,
    company: `${client.apiUrl}companies/2265/`,
    // franchise: `${client.apiUrl}franchises/123/`, // Optional
  },
});

// Update a user (full update)
const updatedUser = await client.users.update(userId, userData);

// Partial update
const partiallyUpdated = await client.users.partialUpdate(userId, {
  email: 'newemail@example.com',
});

// Search helpers
const userBySSN = await client.users.searchByPersnr('12345678901');
const userByAlias = await client.users.searchByEmployeeAlias('JDOE');
const userByEncodedId = await client.users.searchByEncodedUserId('encrypted-id');
```

### Companies

Access company information and organizational structure.

```typescript
// List all accessible companies
const companies = await client.companies.list({ page: 1 });

// Get a specific company
const company = await client.companies.get(companyId);

// Get departments for a company
const departments = await client.companies.getDepartments(companyId);
```

### Departments

Manage department information.

```typescript
// List all accessible departments
const departments = await client.departments.list();

// Get a specific department
const department = await client.departments.get(departmentId);

// Get franchises for a department
const franchises = await client.departments.getFranchises(departmentId);
```

### User Status

Track and manage user status changes in authorization schemes.

```typescript
// List user statuses with filters
const statuses = await client.userstatus.list({
  persnr: '12345678901',
  from_date: '2024-01-01',
});

// Get a specific status
const status = await client.userstatus.get(statusId);

// Set user as inactive (hvilende)
const inactiveStatus = await client.userstatus.setInactive(
  userId,
  'afr',        // appname (authorization scheme)
  'roi',        // reason code
  managerId,    // who set the status
  '2024-11-12', // status date (optional, defaults to today)
  'Optional comment'
);

// Set user as withdrawn (utmeldt)
const withdrawnStatus = await client.userstatus.setWithdrawn(
  userId,
  'gos',
  'rs',
  managerId
);

// Get latest status for a user in a specific scheme
const latestStatus = await client.userstatus.getLatest({
  persnr: '12345678901',
  appname: 'afr',
});
```

**Valid Status Reason Codes:**
- `iaeu`: Not authorized after deregistration
- `rhvu`: Advisor was deregistered
- `roi`: Advisor not updated
- `rpi`: Advisor not practicing
- `hperm`: Leave (permission)
- `hvilende`: Back from deregistered
- `kfa`: Contact FinAut administration
- `sia`: Should not be authorized
- `bs`: Changing position
- `bhsosm`: Business canceled membership
- `sp`: Stopped practicing
- `rs`: Advisor quit
- `utmeldt`: Registered from leave
- `annen`: Other reason
- `uperm`: Leave (permission)

### Results

Access exam and test results.

```typescript
// List results (requires either persnr or from_date)
const results = await client.results.list({
  persnr: '12345678901',
});

// Or get results from a specific date
const recentResults = await client.results.list({
  from_date: '2024-01-01',
});

// Get a specific result
const result = await client.results.get(resultId);

// Helper methods
const userResults = await client.results.getUserResults('12345678901');
const last30Days = await client.results.getRecentResults(30);
```

### Competency Results

Track course completions and competency achievements.

```typescript
// List competency results
const results = await client.competencyResults.list({
  goal: goalId, // Optional filter by goal
});

// Get a specific competency result
const result = await client.competencyResults.get(resultId);

// Create a new competency result (course completion)
const newResult = await client.competencyResults.create({
  user: 'encrypted-user-id',
  goal: goalId,
  finished: '2024-11-12',
  courseinfo: 'Course Name',
  content_responsible: 'Instructor Name',
  value: 10.0,
  external_system: 'Moodle',
  external_id: 'course-123',
  reward_type: rewardTypeId,
});

// Get results for a specific goal
const goalResults = await client.competencyResults.getByGoal(goalId);
```

### Employment

Access employment records.

```typescript
// List employment records
const employments = await client.employment.list();

// Get a specific employment record
const employment = await client.employment.get(employmentId);
```

## Error Handling

The library provides specific exception types for different error scenarios:

```typescript
import {
  FinAutAPIException,
  AuthenticationError,
  ValidationError,
  NotFoundError,
  PermissionDeniedError,
  ServerError,
  RateLimitError,
  ConnectionError,
} from '@norsktest/finautapi-client';

try {
  const user = await client.users.get(123);
} catch (error) {
  if (error instanceof AuthenticationError) {
    console.error('Authentication failed:', error.message);
  } else if (error instanceof NotFoundError) {
    console.error('User not found:', error.message);
  } else if (error instanceof ValidationError) {
    console.error('Validation error:', error.message);
    console.error('Status code:', error.statusCode);
  } else if (error instanceof RateLimitError) {
    console.error('Rate limited. Retry after:', error.retryAfter, 'seconds');
  } else if (error instanceof PermissionDeniedError) {
    console.error('Access denied:', error.message);
  } else if (error instanceof ServerError) {
    console.error('Server error:', error.message);
  } else if (error instanceof ConnectionError) {
    console.error('Connection failed:', error.message);
  }
}
```

## TypeScript Support

The library is written in TypeScript and provides comprehensive type definitions:

```typescript
import {
  User,
  UserCreateData,
  Company,
  Department,
  UserStatus,
  Result,
  CompetencyResult,
  PaginatedResponse,
} from '@norsktest/finautapi-client';

// All API responses are fully typed
const users: PaginatedResponse<User> = await client.users.list();
const user: User = users.results[0];

// Type-safe user creation
const userData: UserCreateData = {
  persnr: '55110094247', // Valid Norwegian SSN/D-number
  first_name: 'Test',
  last_name: 'Testesen',
  email: 'test.bruker@example.com',
  cell_phone: '12345678', // Max 8 digits
  userroles: [`${client.apiUrl}userrole/afr_ka/`], // Full URL required
  work_for: {
    department: `${client.apiUrl}departments/2266/`,
    company: `${client.apiUrl}companies/2265/`,
  },
};
```

### Norwegian SSN/D-number Utilities

The library includes utilities for generating and validating Norwegian SSN/D-numbers for testing:

```typescript
import { generateTestPersnrs, getTestPersnr, isValidPersnr } from '@norsktest/finautapi-client';

// Get a single valid test D-number
const testSSN = getTestPersnr();
console.log(testSSN); // e.g., "55110094247"

// Generate multiple test D-numbers (default: 40)
const testSSNs = generateTestPersnrs(10);
console.log(testSSNs); // Array of 10 valid D-numbers

// Validate a Norwegian SSN/D-number
const isValid = isValidPersnr('55110094247');
console.log(isValid); // true

// Use in user creation
const newUser = await client.users.create({
  persnr: getTestPersnr(), // Generates valid test SSN
  first_name: 'Test',
  last_name: 'Testesen',
  // ... other fields
});
```

**Note:** D-numbers are test identifiers with day+40 in the first two digits. These are valid for testing but should not be used for production data.

## Advanced Usage

### Custom HTTP Client

For advanced scenarios, you can access the underlying HTTP methods:

```typescript
// Make custom GET request
const data = await client.get('/api/custom-endpoint/');

// Make custom POST request
const response = await client.post('/api/custom-endpoint/', { data: 'value' });

// Other HTTP methods
await client.put('/api/resource/123/', data);
await client.patch('/api/resource/123/', partialData);
await client.delete('/api/resource/123/');
```

### Extracting IDs from URLs

The API returns URLs for related resources. Use the helper method to extract IDs:

```typescript
import { FinAutAPIClient } from '@norsktest/finautapi-client';

const url = 'https://api.norsktest.no/user/123/';
const userId = FinAutAPIClient.extractIdFromUrl(url); // Returns 123
```

### Debug Mode

Enable debug mode to log all requests and responses:

```typescript
const client = new FinAutAPIClient({
  clientId: 'your-client-id',
  clientSecret: 'your-client-secret',
  debug: true, // Enable debug logging
});

// All requests will now log details to console
await client.users.list();
// Output:
// [FinAut API] GET /api/user/
// [FinAut API] Response status: 200
// [FinAut API] Response data: { ... }
```

## Examples

See the `examples/` directory for complete working examples:

- `01-basic-authentication.ts` - Basic connection and authentication
- `02-create-user.ts` - Creating and managing users
- `03-list-and-search.ts` - Searching and filtering users
- `04-manage-status.ts` - Managing user statuses
- `05-exam-results.ts` - Working with exam results
- `06-competency-tracking.ts` - Tracking course completions

## Development

### Setup

```bash
# Install dependencies
pnpm install

# Build the library
pnpm run build

# Watch for changes
pnpm run watch

# Run linter
pnpm run lint

# Format code
pnpm run format
```

### Building

```bash
pnpm run build
```

This compiles TypeScript to JavaScript in the `dist/` directory.

## License

MIT License - see LICENSE file for details.

## Support

For issues and questions:
- GitHub Issues: https://github.com/norsktest/finautapi-client-js/issues
- Email: support@norsktest.no

## Related Projects

- [Python Client](https://github.com/norsktest/finautapi-client) - Official Python client library
- [FinAut API Documentation](https://api.norsktest.no/docs/) - Interactive API documentation

## Changelog

### 0.1.0 (2024-11-12)

- Initial release
- Full TypeScript support
- OAuth2 authentication with automatic token refresh
- Complete API coverage for all resources
- Comprehensive error handling
- Full type definitions
