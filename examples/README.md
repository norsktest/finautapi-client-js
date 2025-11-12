# FinAut API Client Examples

This directory contains example code demonstrating various features of the FinAut API client library.

## Setup

Before running the examples, make sure you have:

1. Installed dependencies:
   ```bash
   pnpm install
   ```

2. Built the library:
   ```bash
   pnpm run build
   ```

3. Set up your environment variables:
   ```bash
   export FINAUT_CLIENT_ID=your-client-id
   export FINAUT_CLIENT_SECRET=your-client-secret
   export FINAUT_API_HOST=https://api.norsktest.no
   ```

   Or create a `.env` file in the project root.

## Running Examples

You can run the examples using ts-node:

```bash
npx ts-node examples/01-basic-authentication.ts
```

Or compile and run with Node.js:

```bash
npx tsc examples/01-basic-authentication.ts
node examples/01-basic-authentication.js
```

## Available Examples

### 01-basic-authentication.ts
Demonstrates how to initialize the client and test the connection.

```bash
npx ts-node examples/01-basic-authentication.ts
```

### 02-create-user.ts
Shows how to create, update, and retrieve users.

```bash
npx ts-node examples/02-create-user.ts
```

**Note:** This creates real users in the test environment. Make sure to clean up after testing.

---
**Note:** The examples below have not been verified to work.

### 03-list-and-search.ts
Demonstrates various search and filtering capabilities.

```bash
npx ts-node examples/03-list-and-search.ts
```

### 04-manage-status.ts
Shows how to manage user statuses in authorization schemes.

```bash
npx ts-node examples/04-manage-status.ts
```

### 05-exam-results.ts
Demonstrates working with exam and test results.

```bash
npx ts-node examples/05-exam-results.ts
```

### 06-competency-tracking.ts
Shows how to track course completions and competency achievements.

```bash
npx ts-node examples/06-competency-tracking.ts
```

## Important Notes

- **Test Environment:** All examples should be run against a test environment, not production.
- **Credentials:** Never commit your actual credentials. Use environment variables.
- **Data Cleanup:** Some examples create test data. Remember to clean up after testing.
- **Error Handling:** The examples include basic error handling. In production, you should implement more robust error handling.

## Getting Help

If you encounter issues:

1. Check that your credentials are correct
2. Verify you have access to the test environment
3. Review the main README.md for detailed API documentation
4. Check the API documentation at https://api.norsktest.no/docs/
5. Contact support at support@norsktest.no
