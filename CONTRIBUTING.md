# Contributing to This Project

> **Engineering Team Guidelines — 4-Environment GitFlow Workflow**
> Version 1.0 • KWP-inc

---

## Branch Strategy

We follow a GitFlow-inspired model with four long-lived environment branches:

```
feature/* → develop → qa → uat → main
```

| Branch      | Environment | Purpose                        |
|-------------|-------------|--------------------------------|
| `main`      | Production  | Live website                   |
| `uat`       | UAT         | Client acceptance testing      |
| `qa`        | QA          | Quality assurance testing      |
| `develop`   | DEV         | Senior dev integration         |
| `feature/*` | Local       | Individual feature branches    |
| `bugfix/*`  | Local       | Bug fix branches               |
| `hotfix/*`  | Local       | Emergency production fixes     |

---

## Branch Naming Conventions

```
feature/TICKET-42-user-authentication
bugfix/TICKET-99-fix-login-crash
hotfix/TICKET-11-payment-null-error
```

---

## Commit Message Format (Conventional Commits)

```
feat:   add OAuth2 login flow
fix:    resolve null pointer in payment service
chore:  update npm dependencies
docs:   update API readme
test:   add unit tests for auth module
style:  fix linting warnings in dashboard
```

---

## Pull Request Workflow

### Step 1 — Create Feature Branch
```bash
git checkout develop
git pull origin develop
git checkout -b feature/TICKET-123-short-description
```

### Step 2 — Push & Open PR → `develop`
- Fill in the PR template completely (description, test steps, screenshots)
- Request review from a Senior Developer

### Step 3 — Senior Dev Reviews & Merges → `develop`
- Auto-deploy triggers to DEV environment

### Step 4 — Senior Dev Opens PR: `develop` → `qa`
- QA team runs full test cycles on QA environment

### Step 5 — QA Sign-off → PR: `qa` → `uat`
- Requires **2 approvals**: Senior Developer + CTO
- Client runs acceptance testing on UAT environment

### Step 6 — Client Approval → PR: `uat` → `main`
- Requires **2 approvals**: Senior Developer + CTO
- Production deployment pipeline triggers

---

## Approval Requirements

| PR Target   | Approvals Required | Who Must Approve               |
|-------------|-------------------|--------------------------------|
| `develop`   | 1                 | Senior Developer or CTO        |
| `qa`        | 1                 | Senior Developer or CTO        |
| `uat`       | 2                 | Senior Developer **+** CTO     |
| `main`      | 2                 | Senior Developer **+** CTO     |

---

## Hotfix Process (Emergency Only)

For critical production issues that cannot wait for the normal release cycle:

1. Branch from `main`: `hotfix/TICKET-XX-critical-description`
2. Fix, test locally, open PR → `main`
3. **CTO approves** and merges to `main`
4. Production deploys immediately
5. **MANDATORY**: Backport `hotfix/*` → `uat` → `qa` → `develop` within 24 hours

---

## CI/CD Pipeline

Automated checks run on every PR and must pass before merge:

| Branch Merged | Deploys To  | Pipeline Checks                          |
|---------------|-------------|------------------------------------------|
| `develop`     | DEV         | Lint, Unit Tests, Build                  |
| `qa`          | QA          | Lint, Unit Tests, Build, Integration     |
| `uat`         | UAT         | Full test suite + Smoke tests            |
| `main`        | PRODUCTION  | Full suite + Manual approval gate        |

---

## Team Roles & Permissions

| Role             | GitHub Permission | Can Approve PRs        | Branch Access           |
|------------------|-------------------|------------------------|------------------------|
| CTO              | Admin             | ✅ All branches        | All                    |
| Senior Developer | Maintain          | ✅ develop, qa, uat    | develop, qa, uat       |
| Developer        | Write             | ❌ (raises PRs only)   | feature/*, bugfix/*    |
| QA Engineer      | Triage            | ❌                     | Read only              |

---

## Golden Rules

1. **No direct commits to protected branches** — all code must travel through a Pull Request
2. **Every environment needs approval** — at least 1 reviewer; UAT and Production need 2
3. **Automated tests must pass** — CI checks gate every merge
4. **Emergency hotfix process exists** — CTO approval required, backport mandatory
