# Next.js App (App Router) — Project Guide

This README documents the folder structure, environment variables, proxy, API layer (Axios client + services), reusable components, and permission-based route access. Use it to onboard quickly and maintain consistency across the codebase.

## Contents

- Project overview
- Folder structure
- Environment variables (.env)
- Getting started (install, run, build)
- Dev proxy
- Axios client
- API services
- Reusable UI components
- Permission-based route access (RBAC)
- Linting, formatting, and hooks
- CI/CD
- Theming and styling
- Static assets
- Common tasks

---

## Project Overview

- Framework: Next.js (App Router, TypeScript)
- Linting/Formatting: ESLint, Prettier
- Hooks: Husky pre-commit / pre-push
- CI/CD: Bitbucket pipelines
- Styling: PostCSS / Theme
- Proxy: Dev proxy via Node/Next config or `proxy.ts`

Core files and folders:
- [.env](.env)
- [.eslintrc.json](.eslintrc.json)
- [eslint.config.mjs](eslint.config.mjs)
- [.prettierignore](.prettierignore)
- [.prettierrc](.prettierrc)
- [prettier.config.js](prettier.config.js)
- [bitbucket-pipelines.yml](bitbucket-pipelines.yml)
- [next.config.js](next.config.js)
- [next-env.d.ts](next-env.d.ts)
- [package.json](package.json)
- [postcss.config.mjs](postcss.config.mjs)
- [proxy.ts](proxy.ts)
- [README.md](README.md)
- [tsconfig.json](tsconfig.json)
- [.husky/pre-commit](.husky/pre-commit)
- [.husky/pre-push](.husky/pre-push)
- [app/](app/)
- [public/](public/)
- [public/images/](public/images/)
- [theme/](theme/)
- [.next/](.next/) (build output, not committed)

---

## Folder Structure

```
root
├─ .env
├─ .eslintrc.json
├─ .gitignore
├─ .prettierignore
├─ .prettierrc
├─ bitbucket-pipelines.yml
├─ eslint.config.mjs
├─ next-env.d.ts
├─ next.config.js
├─ package.json
├─ postcss.config.mjs
├─ prettier.config.js
├─ proxy.ts
├─ README.md
├─ tsconfig.json
├─ .husky/
│  ├─ pre-commit
│  └─ pre-push
├─ .next/               # build artifacts
├─ app/                 # Next.js App Router (pages, layouts, routes)
├─ public/
│  └─ images/           # static assets served at /images/...
└─ theme/               # design tokens, CSS variables, themes
```

- [.env](.env): Runtime configuration variables.
- [package.json](package.json): Scripts, dependencies, engines, and tools.
- [next.config.js](next.config.js): Next.js configuration, rewrites/redirects, images, etc.
- [proxy.ts](proxy.ts): Development proxy server/helpers for API calls.
- [tsconfig.json](tsconfig.json): TypeScript configuration.
- [eslint.config.mjs](eslint.config.mjs), [.eslintrc.json](.eslintrc.json): ESLint rules.
- [prettier.config.js](prettier.config.js), [.prettierrc](.prettierrc), [.prettierignore](.prettierignore): Prettier configuration.
- [bitbucket-pipelines.yml](bitbucket-pipelines.yml): CI/CD pipeline.
- [postcss.config.mjs](postcss.config.mjs): PostCSS plugins.
- [app/](app/): Route-handling, server components, client components, layouts.
- [theme/](theme/): Theme system, CSS variables, tokens.
- [public/images/](public/images/): Static images.

---

## Environment Variables (.env)

Copy and paste the template below into [.env](.env) and adjust per environment. Use `NEXT_PUBLIC_` prefix for variables required in the browser.

````env
# filepath: .env
# ========================================
# App
# ========================================
NODE_ENV=development
NEXT_PUBLIC_APP_NAME=NextApp
NEXT_PUBLIC_APP_ENV=local

# ========================================
# API
# ========================================
# Base URL for Axios client (used server & client)
API_BASE_URL=http://localhost:3001
# Browser-visible base URL, if different
NEXT_PUBLIC_API_BASE_URL=http://localhost:3001
# Global timeout for Axios (ms)
API_TIMEOUT=15000

# ========================================
# Auth
# ========================================
# Name of auth token in cookies/local storage (client)
AUTH_TOKEN_NAME=auth_token
# Role cookie name (for simple RBAC via middleware)
AUTH_ROLE_COOKIE=role
# Optional: whether to require auth for all routes by default
REQUIRE_AUTH_BY_DEFAULT=false

# ========================================
# Feature Flags
# ========================================
NEXT_PUBLIC_ENABLE_MOCKS=false
NEXT_PUBLIC_ENABLE_DEBUG=false

# ========================================
# Analytics / Monitoring (optional)
# ========================================
# NEXT_PUBLIC_SENTRY_DSN=
# NEXT_PUBLIC_GA_ID=

# ========================================
# Proxy (optional)
# ========================================
# If using a dev proxy helper (proxy.ts)
PROXY_TARGET=http://localhost:3001
PROXY_ENABLED=true


Below is a **clean, production-ready Markdown README** generated **only from what’s visible in your screenshots**.
It assumes **env vars are already documented**, so I have **not repeated env sections**.

You can **copy-paste this directly** into `README.md`.

---

````md
# Next.js Application

Production-ready Next.js application with a clean architecture, centralized API handling, role-based UI protection, linting, formatting, and CI/CD support.

---

## Tech Stack

- **Next.js (App Router)**
- **TypeScript**
- **Axios** (centralized client)
- **Tailwind CSS**
- **ESLint + Prettier**
- **Husky (Git Hooks)**
- **Bitbucket Pipelines (CI/CD)**

---

## Notes

- Do **not** commit secrets.
- Use per-environment `.env` files:
  - `.env.local`
  - `.env.development`
  - `.env.production`
- Client-side environment variables **must** be prefixed with:

```bash
NEXT_PUBLIC_
````

---

## Getting Started

### 1. Install Dependencies

> Node.js **18+ recommended**

```bash
yarn install --frozen-lockfile
```

### 2. Run Development Server

```bash
yarn dev
```

### 3. Build for Production

```bash
yarn build
```

### 4. Start Production Server

```bash
yarn start
```

Check `package.json` for additional scripts such as:

* `lint`
* `format`
* `typecheck`

---

## Project Structure (High Level)

```
app/
├── components/        # Reusable UI components
├── services/          # API service modules
├── lib/               # Shared utilities (axios client, helpers)
├── (dashboard)/       # Route groups
└── page.tsx
```

---

## Dev Proxy

During local development, API requests are proxied to avoid **CORS issues** and to unify base URLs.

### Common Patterns

* Configure rewrites in `next.config.js`
* Optionally run a standalone proxy referencing `PROXY_TARGET`
* `proxy.ts` is used to forward API requests in development

---

## Axios Client

A **centralized Axios instance** is used for:

* Base URL management
* Auth headers
* Error handling
* Timeout handling

**Location:**

```
app/lib/axiosClient.ts
```

All API calls should go through this client.

---

## Service Layer Pattern

Each backend resource has its own service module to keep pages and components clean.

### Example: Auth Service

**`app/services/authService.ts`**

```ts
import axiosClient from "../lib/axiosClient";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  role?: string;
}

export async function login(payload: LoginPayload): Promise<AuthResponse> {
  const { data } = await axiosClient.post<AuthResponse>("/auth/login", payload);
  return data;
}

export async function logout(): Promise<void> {
  await axiosClient.post("/auth/logout");
}
```

---

### Example: User Service

**`app/services/userService.ts`**

```ts
import axiosClient from "../lib/axiosClient";

export interface User {
  id: string;
  name: string;
  email: string;
  role?: string;
}

export async function getMe(): Promise<User> {
  const { data } = await axiosClient.get<User>("/users/me");
  return data;
}

export async function listUsers(): Promise<User[]> {
  const { data } = await axiosClient.get<User[]>("/users");
  return data;
}

export async function getUser(id: string): Promise<User> {
  const { data } = await axiosClient.get<User>(`/users/${id}`);
  return data;
}
```

---

## Reusable Components

### Button Component

**`app/components/Button.tsx`**

```tsx
import React from "react";

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger";
};

export default function Button({
  variant = "primary",
  children,
  ...rest
}: Props) {
  const className = {
    primary: "px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700",
    secondary:
      "px-4 py-2 rounded bg-gray-200 text-gray-900 hover:bg-gray-300",
    danger: "px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700",
  }[variant];

  return (
    <button className={className} {...rest}>
      {children}
    </button>
  );
}
```

---

## Role-Based UI Protection

### Permission Wrapper Component

Used to conditionally render UI elements based on user roles.

**`app/components/RequirePermission.tsx`**

```tsx
"use client";

import React from "react";

type Props = {
  required: string | string[];
  role?: string;
  children: React.ReactNode;
};

function hasPermission(
  userRole: string | undefined,
  required: string | string[]
) {
  if (!userRole) return false;
  const req = Array.isArray(required) ? required : [required];
  return req.includes(userRole);
}

export default function RequirePermission({
  required,
  role,
  children,
}: Props) {
  if (!hasPermission(role, required)) return null;
  return <>{children}</>;
}
```

---

### Client-Side Usage Example

**`app/(dashboard)/page.tsx`**

```tsx
import RequirePermission from "../components/RequirePermission";
import Button from "../components/Button";

export default async function DashboardPage() {
  // In real apps, read role from cookies/session/server
  const role = "user";

  return (
    <div className="p-6">
      <h1 className="text-xl font-semibold">Dashboard</h1>

      <RequirePermission required={["admin", "manager"]} role={role}>
        <div className="mt-4">
          <Button variant="secondary">Team Settings</Button>
        </div>
      </RequirePermission>
    </div>
  );
}
```

---

## Linting & Formatting

### Config Files

* ESLint:

  * `.eslintrc.json`
  * `eslint.config.mjs`
* Prettier:

  * `.prettierrc`
  * `prettier.config.js`
  * `.prettierignore`

### Commands

```bash
npm run lint
npm run format
```

---

## Git Hooks (Husky)

Configured hooks:

* **pre-commit**
* **pre-push**

These ensure code quality checks before commits and pushes.

---

## CI/CD

CI/CD is handled using **Bitbucket Pipelines**.

**`bitbucket-pipelines.yml`** defines the pipeline stages:

* Install dependencies
* Lint / Typecheck
* Build
* Test
* Deploy

---

## Summary

This project follows:

* Clean separation of concerns
* Centralized API handling
* Scalable service architecture
* Role-based UI rendering
* Strong linting and formatting rules
* Production-ready CI/CD setup

---

## License

Private / Internal Use
