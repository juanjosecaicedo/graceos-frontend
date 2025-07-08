# Development Guidelines - Administración Iglesia

## Project Overview
This is a Next.js 15.3.3 application built with TypeScript for church administration management. The project uses modern web development practices including App Router, Drizzle ORM, shadcn/ui components, and comprehensive API documentation.

## Build & Configuration Instructions

### Prerequisites
- Node.js 18+ 
- pnpm (package manager)
- MySQL 8.0 (for database)
- Docker & Docker Compose (for local development)

### Environment Setup

1. **Clone and Install Dependencies**
   ```bash
   git clone <repository-url>
   cd administracion-iglesia
   pnpm install
   ```

2. **Environment Variables**
   Copy `env.example` to `.env` and configure:
   ```bash
   cp env.example .env
   ```
   
   Required variables:
   ```env
   DB_HOST=localhost
   DB_USER=your_db_user
   DB_PASSWORD=your_db_password
   DB_PORT=3306
   DB_NAME=administracion_iglesia
   DB_ROOT_PASSWORD=your_root_password
   ```

3. **Database Setup**
   ```bash
   # Start MySQL with Docker
   docker-compose up -d
   
   # Run database migrations
   pnpm drizzle-kit push:mysql
   ```

4. **Development Server**
   ```bash
   pnpm dev
   ```

### Build Commands
- `pnpm dev` - Start development server
- `pnpm build` - Build for production
- `pnpm start` - Start production server
- `pnpm lint` - Run ESLint

## Testing Configuration & Guidelines

### Testing Framework
The project uses **Jest** with **React Testing Library** for unit and integration testing.

### Test Configuration
- **Jest Config**: `jest.config.js` - Configured for Next.js with path mapping
- **Setup File**: `jest.setup.js` - Contains global test setup and mocks
- **Test Location**: `src/__tests__/` - All test files should be placed here

### Running Tests
```bash
# Run all tests
pnpm test

# Run tests in watch mode
pnpm test:watch

# Run tests with coverage
pnpm test:coverage
```

### Test Examples

#### Testing Utility Functions
```typescript
// src/__tests__/lib/utils.test.ts
import { cn } from '@/lib/utils'

describe('cn utility function', () => {
  it('should combine class names correctly', () => {
    expect(cn('class1', 'class2')).toBe('class1 class2')
  })
  
  it('should merge Tailwind classes correctly', () => {
    expect(cn('px-2 py-1', 'px-4')).toBe('py-1 px-4')
  })
})
```

#### Testing Validation Schemas
```typescript
// src/__tests__/lib/validations.test.ts
import { loginSchema } from '@/lib/validations'

describe('loginSchema', () => {
  it('should validate correct login data', () => {
    const validData = {
      email: 'test@example.com',
      password: 'password123'
    }
    
    const result = loginSchema.safeParse(validData)
    expect(result.success).toBe(true)
  })
})
```

### Adding New Tests
1. Create test files in `src/__tests__/` following the source structure
2. Use descriptive test names and group related tests with `describe` blocks
3. Test both success and error cases for validation schemas
4. Mock external dependencies (Next.js router, API calls, etc.)

## Development Practices & Code Style

### Project Architecture

#### Directory Structure
```
src/
├── app/                 # Next.js App Router pages and API routes
│   ├── (dashboard)/     # Dashboard pages (route groups)
│   ├── (auth)/         # Authentication pages
│   └── api/            # API route handlers
├── components/         # Reusable React components
│   ├── ui/             # shadcn/ui base components
│   └── auth/           # Authentication components
├── drizzle/           # Database schema and migrations
│   ├── schema/        # Individual schema files
│   └── migrations/    # Database migrations
├── lib/               # Utility functions and configurations
├── hooks/             # Custom React hooks
├── features/          # Feature-specific components
└── data/              # Data layer and environment config
```

#### Key Technologies
- **Frontend**: Next.js 15 (App Router), React 18, TypeScript
- **Styling**: Tailwind CSS with shadcn/ui components
- **Database**: MySQL with Drizzle ORM
- **Validation**: Zod schemas
- **Authentication**: JWT with bcryptjs
- **UI Components**: Radix UI primitives with custom styling

### Code Style Guidelines

#### TypeScript Conventions
- Use strict TypeScript configuration
- Define proper interfaces and types
- Use `type` for unions and primitives, `interface` for object shapes
- Leverage Zod for runtime validation and type inference

#### Import Organization
```typescript
// External libraries first
import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"

// Internal imports with path aliases
import { db } from "@/lib/db/connection"
import { users } from "@/drizzle/schema/users"
import { validateRequest } from "@/lib/api-utils"
```

#### Component Patterns
- Use `React.forwardRef` for components that need ref forwarding
- Implement proper TypeScript interfaces extending HTML attributes
- Use class-variance-authority (cva) for component variants
- Follow shadcn/ui patterns for consistent styling

#### API Route Structure
- Use comprehensive Swagger/OpenAPI documentation
- Implement proper error handling and validation
- Follow RESTful conventions
- Use Drizzle ORM for database operations

#### Database Schema
- Define schemas in separate files under `src/drizzle/schema/`
- Use proper TypeScript types with Drizzle
- Implement proper relationships and constraints
- Use migrations for schema changes

### Environment Management
- Use `@t3-oss/env-nextjs` for type-safe environment variables
- Validate environment variables with Zod schemas
- Separate client and server environment variables
- Use environment-specific configurations

### Styling Guidelines
- Use Tailwind CSS with custom design tokens
- Implement dark mode support with CSS custom properties
- Follow shadcn/ui color system and component patterns
- Use the `cn()` utility for conditional class names

### Database Guidelines
- Use Drizzle ORM for type-safe database operations
- Implement proper error handling for database operations
- Use transactions for complex operations
- Follow proper migration practices

### API Documentation
- Document all API endpoints with Swagger/OpenAPI
- Include request/response schemas
- Provide example requests and responses
- Document authentication requirements

### Security Practices
- Hash passwords with bcryptjs
- Implement proper JWT authentication
- Validate all inputs with Zod schemas
- Use environment variables for sensitive data
- Implement proper CORS and security headers

## Debugging & Development Tools

### Useful Commands
```bash
# Database operations
pnpm drizzle-kit generate:mysql  # Generate migrations
pnpm drizzle-kit push:mysql      # Push schema changes
pnpm drizzle-kit studio          # Open Drizzle Studio

# Development
pnpm dev                         # Start with hot reload
pnpm build                       # Test production build
pnpm lint                        # Check code style
```

### Development Tips
- Use Drizzle Studio for database inspection
- Leverage TypeScript strict mode for better error catching
- Use the browser dev tools for debugging React components
- Check Next.js build output for optimization opportunities
- Monitor bundle size and performance metrics

### Common Patterns
- Use server actions for form submissions
- Implement optimistic updates for better UX
- Use React Query or SWR for client-side data fetching
- Implement proper loading and error states
- Use Suspense boundaries for better loading experiences

## Additional Notes
- The project follows Spanish language conventions for user-facing content
- API responses and validation messages are in Spanish
- The application is designed for church administration with specific domain models
- All database operations use Drizzle ORM for type safety
- The UI follows modern design principles with accessibility in mind