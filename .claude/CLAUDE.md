# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Node.js/TypeScript client library for the FinAut API, which manages Norwegian authorization and certification systems. It is a TypeScript port of the [Python client library](https://github.com/norsktest/finautapi-client), designed to match its API surface and behavior.

**Status**: Work in progress (see README.md header)

## Development Commands

**Package Manager**: This project uses `pnpm` (not npm or yarn).

```bash
# Install dependencies
pnpm install

# Build the library (compiles TypeScript to dist/)
pnpm run build

# Watch mode for development
pnpm run watch

# Run linter
pnpm run lint

# Format code
pnpm run format

# Run tests
pnpm run test
pnpm run test:watch
```

## Architecture

### Core Design Pattern

The library follows a **resource-based architecture** where each API endpoint group is represented by a resource class:

```
FinAutAPIClient (main client)
  ├── users: UserResource
  ├── companies: CompanyResource
  ├── departments: DepartmentResource
  ├── userstatus: UserStatusResource
  ├── results: ResultResource
  ├── competencyResults: CompetencyResultResource
  └── employment: EmploymentResource
```

### URL Construction

**Critical**: The API uses two different URL patterns:

1. **Token endpoint**: `${host}/o/token/` (OAuth2 token)
2. **API endpoints**: `${host}/finautapi/v1/{resource}/` (all API calls)

The `FinAutAPIClient` class has a public `apiUrl` property that **must be used** for constructing hyperlinked fields in API requests:

```typescript
// CORRECT - hyperlinked fields need full URLs
userroles: [`${client.apiUrl}userrole/afr_ka/`]
work_for: {
  department: `${client.apiUrl}departments/2266/`,
  company: `${client.apiUrl}companies/2265/`
}

// WRONG - will cause validation errors
userroles: ['userrole/afr_ka/']
```

### Request Flow

1. Resource method called (e.g., `client.users.create()`)
2. Resource passes endpoint to `client.request(method, endpoint, config)`
3. Client joins `apiUrl` with `endpoint` using `joinUrl()` helper
4. Client gets auth headers from `OAuth2Handler`
5. Request made via axios with full URL

### Authentication

- Uses OAuth2 Client Credentials flow
- Token automatically refreshed 60 seconds before expiry
- Token URL and API URL are configurable but have sensible defaults
- Debug mode logs auth operations (enable with `debug: true`)

## Key Implementation Details

### Norwegian SSN/D-number Validation

The library includes utilities in `src/utils/persnr.ts` for generating and validating Norwegian SSN/D-numbers using MOD11 checksum:

- `generateTestPersnrs(count)` - Generate valid test D-numbers
- `getTestPersnr()` - Get a single valid test D-number
- `isValidPersnr(pnr)` - Validate a Norwegian SSN/D-number

D-numbers are test identifiers with day+40 in first two digits.

### Validation Requirements

When creating users, these field validations apply:

- `persnr`: Must be valid 11-digit Norwegian SSN (use `getTestPersnr()` for testing)
- `cell_phone`: Max 8 digits, no country code
- `userroles`: Must be full URLs using `${client.apiUrl}userrole/{role_name}/`
- `work_for`: Object with `department` and `company` as full URLs

### Error Handling

The library provides specific exception types that map to HTTP status codes:

- `AuthenticationError` (401)
- `PermissionDeniedError` (403)
- `NotFoundError` (404)
- `ValidationError` (400, 422, 424, 409)
- `RateLimitError` (429) - includes `retryAfter` property
- `ServerError` (5xx)
- `ConnectionError` (network failures)

All exceptions extend `FinAutAPIException` with `statusCode`, `message`, and `response` properties.

### TypeScript Types

All API types are defined in `src/types.ts`:

- Use interfaces for data structures (not types)
- Resource responses use `PaginatedResponse<T>` for list endpoints
- Hyperlinked fields use string URLs (not IDs)
- `WorkForData` interface for employment information

## Common Patterns

### Adding New Resources

1. Create resource class in `src/resources/{name}.ts`
2. Define endpoint as relative path (e.g., `'myresource'` not `'/api/myresource'`)
3. Add resource property to `FinAutAPIClient` class
4. Initialize resource in constructor: `this.myResource = new MyResource(this)`
5. Export from `src/index.ts`

### Working with Hyperlinked Fields

Always use `client.apiUrl` prefix for fields that reference other resources:

```typescript
// In resource methods
`${this.client.apiUrl}user/${userId}/`

// In user code
`${client.apiUrl}userrole/afr_ka/`
```

### Debug Mode

Enable debug logging to see all requests/responses:

```typescript
const client = new FinAutAPIClient({
  debug: true,
  // ... other config
});
```

This logs:
- OAuth2 token requests and responses
- API request/response details
- Token expiration/refresh operations

## Related Documentation

- **Python Client**: https://github.com/norsktest/finautapi-client
- **Server Code**: Located at `/srv/lib/finaut/finautapi/` (Django REST Framework)
- **Examples**: See `examples/` directory (note: only 01 and 02 are verified to work)

## Important Notes

- All resource endpoints use relative paths (no `/api/` prefix)
- The client automatically handles URL joining and authentication
- Examples create real data in test environment - cleanup required
- Library matches Python client's API surface for consistency
