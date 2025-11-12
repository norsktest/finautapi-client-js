# Contributing to FinAut API Client

Thank you for your interest in contributing to the FinAut API Client for Node.js!

## Development Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/norsktest/finautapi-client-js.git
   cd finautapi-client-js
   ```

2. **Install dependencies:**
   ```bash
   pnpm install
   ```

3. **Set up environment variables:**
   Copy `.env.example` to `.env` and fill in your credentials:
   ```bash
   cp .env.example .env
   ```

4. **Build the library:**
   ```bash
   pnpm run build
   ```

## Project Structure

```
finautapi-client-js/
├── src/                      # Source code
│   ├── auth.ts              # OAuth2 and Basic authentication handlers
│   ├── client.ts            # Main API client class
│   ├── exceptions.ts        # Custom exception classes
│   ├── types.ts             # TypeScript type definitions
│   ├── index.ts             # Main export file
│   └── resources/           # API resource handlers
│       ├── users.ts
│       ├── companies.ts
│       ├── departments.ts
│       ├── userstatus.ts
│       ├── results.ts
│       ├── competency-result.ts
│       └── employment.ts
├── examples/                # Example code
├── dist/                    # Compiled JavaScript (generated)
├── package.json
├── tsconfig.json
├── jest.config.js
└── README.md
```

## Development Workflow

### Building

```bash
# Build once
pnpm run build

# Watch for changes and rebuild
pnpm run watch
```

### Code Quality

```bash
# Run linter
pnpm run lint

# Format code
pnpm run format
```

### Testing

```bash
# Run tests
pnpm run test

# Run tests in watch mode
pnpm run test:watch
```

## Code Style

- **TypeScript:** Use TypeScript for all new code
- **Types:** Prefer interfaces over types for object shapes
- **Naming:** Use camelCase for variables/functions, PascalCase for classes/types
- **Async/Await:** Use async/await instead of callbacks or raw promises
- **Error Handling:** Use the custom exception classes provided
- **Comments:** Add JSDoc comments for public APIs

## Adding New Resources

To add a new API resource:

1. **Create the resource class** in `src/resources/`:
   ```typescript
   // src/resources/my-resource.ts
   import { FinAutAPIClient } from '../client';
   import { MyType, PaginatedResponse } from '../types';

   export class MyResource {
     private client: FinAutAPIClient;
     private endpoint = '/api/myresource';

     constructor(client: FinAutAPIClient) {
       this.client = client;
     }

     public async list(): Promise<PaginatedResponse<MyType>> {
       return this.client.get(`${this.endpoint}/`);
     }

     public async get(id: number): Promise<MyType> {
       return this.client.get(`${this.endpoint}/${id}/`);
     }
   }
   ```

2. **Add types** to `src/types.ts`:
   ```typescript
   export interface MyType {
     id: number;
     name: string;
     // ... other fields
   }
   ```

3. **Import and initialize** in `src/client.ts`:
   ```typescript
   import { MyResource } from './resources/my-resource';

   export class FinAutAPIClient {
     public myResource: MyResource;

     constructor(config: FinAutClientConfig) {
       // ... existing code
       this.myResource = new MyResource(this);
     }
   }
   ```

4. **Export** from `src/index.ts`:
   ```typescript
   export { MyResource } from './resources/my-resource';
   ```

5. **Add tests** in `src/resources/__tests__/my-resource.test.ts`

6. **Update documentation** in `README.md`

## Adding New Features

1. **Create a feature branch:**
   ```bash
   git checkout -b feature/my-new-feature
   ```

2. **Make your changes** following the code style guidelines

3. **Add tests** for new functionality

4. **Update documentation** if needed

5. **Build and test:**
   ```bash
   pnpm run build
   pnpm run lint
   pnpm run test
   ```

6. **Commit your changes:**
   ```bash
   git add .
   git commit -m "Add my new feature"
   ```

7. **Push and create a pull request:**
   ```bash
   git push origin feature/my-new-feature
   ```

## Pull Request Guidelines

- **Title:** Use a clear, descriptive title
- **Description:** Explain what changes you made and why
- **Tests:** Include tests for new features
- **Documentation:** Update README and code comments
- **Code Style:** Ensure code passes linting
- **Build:** Verify the build succeeds

## Reporting Issues

When reporting issues, please include:

- Node.js version
- Package version
- Steps to reproduce
- Expected behavior
- Actual behavior
- Error messages/stack traces
- Code sample (if applicable)

## Questions?

If you have questions about contributing:

- Check the [README](README.md) for general usage
- Review existing [issues](https://github.com/norsktest/finautapi-client-js/issues)
- Contact: support@norsktest.no

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
