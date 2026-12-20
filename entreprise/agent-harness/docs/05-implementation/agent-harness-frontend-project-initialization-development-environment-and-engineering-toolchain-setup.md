# Agent Harness Frontend Project Initialization, Development Environment & Engineering Toolchain Setup

**Document ID:** DOC-145  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Frontend Implementation / Engineering Foundation

---

# 1. Purpose

This document defines the standard procedure for initializing the Agent Harness frontend project.

It establishes:

- Frontend project initialization.
- Runtime and package manager requirements.
- React and TypeScript configuration.
- Vite configuration.
- Tailwind CSS and shadcn/ui setup.
- Routing and application providers.
- Code quality and formatting tools.
- Testing infrastructure.
- Environment configuration.
- Development scripts.
- Initial folder structure.
- Local development workflow.
- CI quality checks.

The objective is to create a maintainable frontend foundation before implementing business features.

# 2. Technology Decisions

## 2.1 Approved baseline

| Area | Technology |
|---|---|
| Runtime | Node.js LTS, pinned by project |
| Package manager | pnpm |
| Framework | React |
| Language | TypeScript |
| Build tool | Vite |
| Styling | Tailwind CSS |
| Component library | shadcn/ui |
| Icons | Lucide |
| Routing | React Router |
| Server state | TanStack Query |
| Client state | Zustand |
| Forms | React Hook Form |
| Validation | Zod |
| Unit testing | Vitest |
| Component testing | React Testing Library |
| API mocking | MSW |
| E2E testing | Playwright |
| Linting | ESLint |
| Formatting | Prettier |

## 2.2 Version management

Use a supported Node.js LTS release and pin the selected version.

Recommended files:

```text
.nvmrc
.node-version
package.json
pnpm-lock.yaml
```

The project must use one package manager consistently.

Do not mix npm, pnpm and Yarn lockfiles.

Use `pnpm-lock.yaml` as the dependency lockfile.

The exact Node.js and dependency versions must be recorded in the repository and updated through controlled dependency maintenance.

# 3. Repository Structure

The frontend is located under the repository root.

```text
agent-harness/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── app/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── features/
│   │   ├── shared/
│   │   ├── styles/
│   │   ├── main.tsx
│   │   └── vite-env.d.ts
│   │
│   ├── tests/
│   ├── e2e/
│   ├── index.html
│   ├── package.json
│   ├── pnpm-lock.yaml
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── README.md
│
├── backend/
├── database/
├── docs/
├── infrastructure/
├── scripts/
├── tests/
└── docker-compose.yml
```

The frontend must remain independently buildable and testable.

# 4. Project Initialization

## 4.1 Prerequisites

Install:

- Node.js LTS.
- pnpm.
- Git.
- VS Code or another TypeScript-compatible IDE.

Verify:

```bash
node --version
pnpm --version
git --version
```

The selected Node.js version must match `.nvmrc` or the equivalent version-management configuration.

## 4.2 Initialize React with Vite

From the repository root:

```bash
mkdir -p frontend
cd frontend

pnpm create vite . --template react-ts

pnpm install
```

Verify the application:

```bash
pnpm dev
```

The initial Vite page should load successfully.

## 4.3 Pin the Node.js version

Create `.nvmrc` in the frontend directory with the approved Node.js LTS major or exact version.

Use the same version in:

- Developer environments.
- CI pipelines.
- Container build stages.
- Automated test environments.

Avoid floating runtime versions in production builds.

# 5. TypeScript Configuration

TypeScript strict mode must be enabled.

Recommended compiler settings:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "verbatimModuleSyntax": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitOverride": true
  },
  "include": ["src", "tests", "e2e"]
}
```

The configuration may be split into application and tooling configurations if required by Vite.

Rules:

- Avoid `any`.
- Prefer explicit API response types.
- Use generated API types where available.
- Validate external data at runtime where necessary.
- Do not use TypeScript types as a substitute for runtime validation.
- Do not suppress compiler errors without justification.

# 6. Application Dependencies

Install the core dependencies:

```bash
pnpm add \
  react-router-dom \
  @tanstack/react-query \
  zustand \
  react-hook-form \
  zod \
  @hookform/resolvers \
  lucide-react \
  @xyflow/react \
  recharts \
  @tanstack/react-table
```

Install development dependencies:

```bash
pnpm add -D \
  typescript \
  @types/node \
  @types/react \
  @types/react-dom \
  vite \
  vitest \
  jsdom \
  @testing-library/react \
  @testing-library/jest-dom \
  @testing-library/user-event \
  @playwright/test \
  msw \
  eslint \
  @eslint/js \
  typescript-eslint \
  eslint-plugin-react-hooks \
  eslint-plugin-react-refresh \
  prettier \
  prettier-plugin-tailwindcss
```

Versions should be managed by the package manager and committed in the lockfile.

Do not install libraries speculatively. Add dependencies when an implementation requirement justifies them.

# 7. Styling and UI Foundation

## 7.1 Tailwind CSS

Configure Tailwind using the integration compatible with the selected Vite and Tailwind versions.

The setup must provide:

- Design tokens.
- Semantic colors.
- Typography.
- Spacing.
- Border radius.
- Focus styles.
- Dark/light theme support if required.
- Responsive breakpoints.

## 7.2 shadcn/ui

Initialize shadcn/ui after Tailwind and path aliases are configured.

Use the shared UI directory:

```text
src/
└── components/
    └── ui/
```

Recommended initial components:

- Button.
- Input.
- Label.
- Card.
- Badge.
- Dialog.
- Dropdown menu.
- Select.
- Table.
- Tabs.
- Tooltip.
- Skeleton.
- Alert.
- Separator.
- Sheet.
- Form.

Do not install every available component automatically.

Add components as needed by the screen inventory.

## 7.3 Design system ownership

Design tokens should be centrally defined.

Feature components must consume tokens rather than introducing arbitrary colors and spacing.

Avoid duplicate button, dialog, table and form implementations.

# 8. Application Architecture

## 8.1 Initial source structure

```text
src/
├── app/
│   ├── layouts/
│   ├── providers/
│   ├── router/
│   └── config/
│
├── components/
│   ├── ui/
│   ├── common/
│   └── layout/
│
├── features/
│   ├── dashboard/
│   ├── agents/
│   ├── workflows/
│   ├── executions/
│   ├── approvals/
│   └── observability/
│
├── shared/
│   ├── api/
│   ├── auth/
│   ├── hooks/
│   ├── lib/
│   ├── types/
│   └── utils/
│
├── styles/
├── main.tsx
└── vite-env.d.ts
```

## 8.2 Application providers

Create a centralized provider composition.

```tsx
// src/app/providers/app-providers.tsx

import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 30_000,
    },
  },
});

interface AppProvidersProps {
  children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}
```

Authentication, routing, theme and other providers should be added as their implementation becomes available.

Provider order must be documented when dependencies exist between providers.

## 8.3 Application entry point

```tsx
// src/main.tsx

import React from "react";
import ReactDOM from "react-dom/client";
import { AppProviders } from "./app/providers/app-providers";
import { AppRouter } from "./app/router/app-router";
import "./styles/globals.css";

ReactDOM.createRoot(
  document.getElementById("root")!,
).render(
  <React.StrictMode>
    <AppProviders>
      <AppRouter />
    </AppProviders>
  </React.StrictMode>,
);
```

The router should be the single application navigation entry point.

# 9. Routing Foundation

Create the initial route structure:

```tsx
// src/app/router/app-router.tsx

import { createBrowserRouter, RouterProvider } from "react-router-dom";

const router = createBrowserRouter([
  {
    path: "/",
    element: <div>Agent Harness</div>,
  },
  {
    path: "*",
    element: <div>Page not found</div>,
  },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
```

This is a temporary foundation.

The actual application shell and feature routes will be implemented in subsequent steps.

Expected route groups:

```text
/login

/dashboard

/agents
/agents/new
/agents/:agentId
/agents/:agentId/edit

/workflows
/workflows/new
/workflows/:workflowId
/workflows/:workflowId/designer

/executions
/executions/:executionId

/approvals
/approvals/:approvalId

/profile
```

Protected route behavior must be implemented together with the authentication integration.

# 10. Environment Configuration

## 10.1 Environment variables

Vite exposes variables prefixed with `VITE_` to browser code.

Only public configuration values may use this prefix.

Example `.env.example`:

```dotenv
VITE_APP_NAME=Agent Harness
VITE_APP_ENV=development
VITE_API_BASE_URL=/api
VITE_ENABLE_DEV_TOOLS=false
```

Do not place:

- API secrets.
- Database credentials.
- LLM provider keys.
- Connector credentials.
- Signing keys.
- Private tokens.

in frontend environment variables.

## 10.2 Runtime configuration

For environments where the same frontend artifact is promoted across environments, use a runtime configuration endpoint or file.

Example:

```json
{
  "environment": "development",
  "apiBaseUrl": "/api",
  "features": {
    "workflowDesigner": true,
    "traceExplorer": true
  }
}
```

The runtime configuration must be:

- Public.
- Validated.
- Environment-specific.
- Served through a controlled deployment mechanism.
- Free of secrets.

Do not use runtime configuration as an authorization mechanism.

# 11. Code Quality Configuration

## 11.1 ESLint

Use ESLint with TypeScript and React Hooks rules.

The project must detect:

- Unused variables.
- Invalid React Hook usage.
- TypeScript errors.
- Unnecessary suppressions.
- Inconsistent imports.
- Common unsafe coding patterns.

## 11.2 Prettier

Use Prettier for consistent formatting.

Example `.prettierrc.json`:

```json
{
  "semi": true,
  "singleQuote": false,
  "trailingComma": "all",
  "printWidth": 90,
  "plugins": ["prettier-plugin-tailwindcss"]
}
```

## 11.3 Git ignore

Example `.gitignore` entries:

```gitignore
node_modules/
dist/
coverage/
playwright-report/
test-results/

.env
.env.local
.env.*.local

*.log
.DS_Store
```

Commit `.env.example`, not local environment files.

# 12. Testing Infrastructure

## 12.1 Vitest

Configure Vitest to use jsdom for component tests.

Example configuration:

```ts
// vitest.config.ts

import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./tests/setup.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "html"],
    },
  },
});
```

Install the compatible coverage provider when enabling coverage.

## 12.2 Testing setup

```ts
// tests/setup.ts

import "@testing-library/jest-dom/vitest";
```

## 12.3 MSW

Use MSW to mock backend APIs during development and testing.

Mock handlers must follow approved API contracts.

Do not use mock handlers in production builds.

## 12.4 Playwright

Initialize Playwright:

```bash
pnpm exec playwright install
```

Keep E2E tests under:

```text
e2e/
```

The initial smoke test should verify that the application loads and displays the expected application identity.

# 13. Package Scripts

Define consistent scripts in `package.json`.

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "typecheck": "tsc --noEmit",
    "lint": "eslint .",
    "lint:fix": "eslint . --fix",
    "format": "prettier --write .",
    "format:check": "prettier --check .",
    "test": "vitest",
    "test:run": "vitest run",
    "test:coverage": "vitest run --coverage",
    "test:e2e": "playwright test"
  }
}
```

Scripts must be verified against the actual generated Vite configuration and TypeScript project references. Avoid maintaining duplicate or contradictory build configurations.

# 14. Local Development Workflow

## 14.1 Installation

```bash
cd frontend
pnpm install --frozen-lockfile
```

## 14.2 Start development

```bash
pnpm dev
```

## 14.3 Validate changes

```bash
pnpm typecheck
pnpm lint
pnpm format:check
pnpm test:run
pnpm build
```

## 14.4 Run E2E tests

Start the application in the configured test environment, then:

```bash
pnpm test:e2e
```

## 14.5 Dependency management

When adding a dependency:

1. Confirm that an existing library cannot provide the required capability.
2. Review license and maintenance status.
3. Review security advisories.
4. Add the dependency.
5. Commit the updated lockfile.
6. Run the full quality checks.

Do not manually edit the lockfile.

# 15. CI Pipeline Requirements

The initial CI pipeline must execute:

```text
Checkout
   |
Install pinned Node.js
   |
Install pnpm
   |
Install dependencies using frozen lockfile
   |
TypeScript check
   |
ESLint
   |
Prettier check
   |
Unit tests
   |
Production build
   |
Dependency security scan
   |
Publish build artifact
```

E2E tests should run in a dedicated job with a controlled test environment.

CI must fail on:

- TypeScript errors.
- Lint errors.
- Formatting violations.
- Failed tests.
- Failed production build.
- Critical or high-severity dependency vulnerabilities according to the approved security policy.

# 16. Frontend Containerization

Containerization may be introduced as part of the deployment foundation.

If using a multi-stage Docker build:

- Use a pinned Node.js image.
- Use Corepack or an explicitly pinned pnpm installation.
- Copy `package.json` and `pnpm-lock.yaml`.
- Use `pnpm install --frozen-lockfile`.
- Build the application.
- Copy only production static assets into the runtime image.
- Run the static server as a non-root user.
- Expose only the required HTTP port.
- Do not copy build-time secrets into the image.

The Dockerfile must match the actual package manager and lockfile.

# 17. Engineering Standards

The following rules apply from the first implementation commit:

1. TypeScript strict mode is mandatory.
2. Components should have clear responsibilities.
3. Business features must remain within feature modules.
4. Shared components must be reusable and business-independent.
5. API calls must go through the shared API client.
6. Server state must use TanStack Query.
7. Zustand must be used selectively.
8. Forms must use consistent validation patterns.
9. No secrets may be embedded in the frontend.
10. All critical interactions must have loading, empty and error states.
11. All sensitive operations must reconcile uncertain outcomes.
12. All important screens must support keyboard navigation.
13. No direct database or enterprise connector access from the browser.
14. Avoid unnecessary dependencies.
15. Keep tests close to the code they validate where appropriate.

# 18. Definition of Done

The project initialization step is complete when:

- [ ] React and TypeScript application initialized.
- [ ] Vite development server works.
- [ ] Node.js version is pinned.
- [ ] pnpm is configured.
- [ ] Lockfile is committed.
- [ ] TypeScript strict mode is enabled.
- [ ] Tailwind is configured.
- [ ] shadcn/ui foundation is initialized.
- [ ] Lucide icons are available.
- [ ] React Router is configured.
- [ ] TanStack Query provider is configured.
- [ ] ESLint is configured.
- [ ] Prettier is configured.
- [ ] Vitest is configured.
- [ ] Testing Library is configured.
- [ ] Playwright is initialized.
- [ ] Environment example is available.
- [ ] No secrets are committed.
- [ ] Production build succeeds.
- [ ] CI commands are documented.

# 19. Next Implementation Steps

After project initialization, implementation should continue in this order:

| Step | Deliverable |
|---|---|
| FE-001 | Initialize frontend project |
| FE-002 | Configure TypeScript and path aliases |
| FE-003 | Configure Tailwind and shadcn/ui |
| FE-004 | Configure ESLint and Prettier |
| FE-005 | Configure testing infrastructure |
| FE-006 | Implement application providers |
| FE-007 | Implement routing foundation |
| FE-008 | Implement runtime configuration |
| FE-009 | Create application shell |
| FE-010 | Implement design tokens and shared components |

The application shell and feature modules must follow the approved UX and architecture specifications.

# 20. Final Architecture Decision

The Agent Harness frontend will use React, TypeScript, Vite and pnpm.

The project will follow a feature-oriented architecture with strict TypeScript settings, centralized application providers, shared API infrastructure, and automated quality checks.

All dependencies will be version-controlled through the pnpm lockfile.

The frontend will remain independently buildable, testable, and deployable.

This document establishes the engineering foundation. It does not authorize implementation of business functionality outside the approved MVP scope.
