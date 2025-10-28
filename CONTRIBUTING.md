# Contributing to Moose Lodge #620 Event Calendar

Thank you for your interest in contributing to the Moose Lodge #620 Event Calendar System! This document provides guidelines and instructions for contributing to the project.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [Development Workflow](#development-workflow)
- [Code Style Guidelines](#code-style-guidelines)
- [Testing Requirements](#testing-requirements)
- [Commit Messages](#commit-messages)
- [Pull Request Process](#pull-request-process)
- [Reporting Bugs](#reporting-bugs)
- [Suggesting Enhancements](#suggesting-enhancements)

## Code of Conduct

This project is maintained for Moose Lodge #620. All contributors are expected to:

- Be respectful and professional
- Focus on constructive feedback
- Prioritize the needs of the lodge members
- Maintain confidentiality of any sensitive information
- Follow best practices for security and privacy

## Getting Started

### Prerequisites

Before contributing, ensure you have:

- Node.js 20.19 or higher
- npm or yarn
- MongoDB (local instance or Atlas account)
- Git
- A code editor (VS Code recommended)
- Basic knowledge of Next.js, React, and TypeScript

### Development Setup

1. Fork the repository on your Git hosting platform

2. Clone your fork:
```bash
git clone <your-fork-url>
cd moose-lodge-calendar
```

3. Add the upstream repository:
```bash
git remote add upstream <original-repository-url>
```

4. Run the setup script:
```bash
./scripts/setup.sh
```

5. Create a new branch for your work:
```bash
git checkout -b feature/your-feature-name
```

## Development Workflow

### 1. Stay Synchronized

Before starting work, sync with the upstream repository:

```bash
git checkout main
git pull upstream main
git push origin main
```

### 2. Create a Feature Branch

Always create a new branch for your changes:

```bash
git checkout -b feature/descriptive-name
# or
git checkout -b fix/bug-description
```

Branch naming conventions:
- `feature/` - New features
- `fix/` - Bug fixes
- `docs/` - Documentation updates
- `refactor/` - Code refactoring
- `test/` - Test additions or updates
- `chore/` - Maintenance tasks

### 3. Make Your Changes

- Write clean, maintainable code
- Follow the code style guidelines (see below)
- Add tests for new functionality
- Update documentation as needed
- Test your changes thoroughly

### 4. Commit Your Changes

Write clear, descriptive commit messages (see guidelines below)

```bash
git add .
git commit -m "feat: add recurring event exception handling"
```

### 5. Push and Create Pull Request

```bash
git push origin feature/your-feature-name
```

Then create a pull request through your Git hosting platform.

## Code Style Guidelines

### TypeScript/JavaScript

- Use TypeScript for all new code
- Follow the existing code structure and patterns
- Use meaningful variable and function names
- Prefer `const` over `let`, avoid `var`
- Use async/await over promises when possible
- Add JSDoc comments for complex functions

**Example:**
```typescript
/**
 * Generates recurring event instances based on pattern
 * @param baseEvent - The base event configuration
 * @param pattern - Recurrence pattern (weekly, custom)
 * @param endDate - Last date for recurrence
 * @returns Array of event instances
 */
export function generateRecurringEvents(
  baseEvent: EventInput,
  pattern: RecurrencePattern,
  endDate: Date
): EventInstance[] {
  // Implementation
}
```

### React Components

- Use functional components with hooks
- Keep components focused and single-purpose
- Extract reusable logic into custom hooks
- Use TypeScript interfaces for props
- Follow the existing component structure

**Example:**
```typescript
interface EventCardProps {
  event: Event;
  onEdit: (event: Event) => void;
  onDelete: (eventId: string) => void;
}

export function EventCard({ event, onEdit, onDelete }: EventCardProps) {
  // Component implementation
}
```

### CSS/Styling

- Use Tailwind CSS utility classes
- Follow mobile-first responsive design
- Maintain consistent spacing and colors
- Use existing theme colors and variables
- Avoid inline styles when possible

### File Organization

```
src/
├── app/                # Next.js app directory
│   ├── api/           # API routes
│   ├── admin/         # Admin pages
│   └── (public)/      # Public pages
├── components/        # React components
│   ├── admin/        # Admin-specific components
│   ├── calendar/     # Calendar components
│   └── layout/       # Layout components
├── lib/              # Utility functions and configurations
├── models/           # Database models
└── types/            # TypeScript type definitions
```

### Naming Conventions

- **Files**: PascalCase for components (`EventCard.tsx`), camelCase for utilities (`dateHelpers.ts`)
- **Components**: PascalCase (`EventForm`, `CalendarView`)
- **Functions**: camelCase (`formatDate`, `validateEvent`)
- **Constants**: UPPER_SNAKE_CASE (`MAX_EVENTS_PER_PAGE`)
- **Interfaces/Types**: PascalCase with descriptive names (`EventFormData`, `RecurrencePattern`)

## Testing Requirements

All contributions must include appropriate tests.

### Test Types

1. **Unit Tests** - For utility functions and helpers
2. **Component Tests** - For React components
3. **Integration Tests** - For API endpoints
4. **E2E Tests** - For critical user flows

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm test -- --watch

# Run specific test file
npm test -- EventForm.test.tsx

# Run with coverage
npm test -- --coverage
```

### Writing Tests

**Unit Test Example:**
```typescript
import { describe, it, expect } from 'vitest';
import { formatEventDate } from '@/lib/dateHelpers';

describe('formatEventDate', () => {
  it('formats date correctly', () => {
    const date = new Date('2025-01-15T19:00:00');
    expect(formatEventDate(date)).toBe('January 15, 2025');
  });

  it('handles invalid dates', () => {
    expect(formatEventDate(null)).toBe('Invalid Date');
  });
});
```

**Component Test Example:**
```typescript
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { EventCard } from '@/components/admin/EventCard';

describe('EventCard', () => {
  it('displays event title', () => {
    const event = {
      _id: '1',
      title: 'Bingo Night',
      date: new Date(),
      // ...other props
    };

    render(<EventCard event={event} onEdit={() => {}} onDelete={() => {}} />);
    expect(screen.getByText('Bingo Night')).toBeInTheDocument();
  });
});
```

### Test Coverage Requirements

- Aim for at least 80% code coverage
- All new features must have tests
- Bug fixes should include regression tests
- Critical paths require E2E tests

## Commit Messages

Follow the Conventional Commits specification:

### Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types

- `feat` - New feature
- `fix` - Bug fix
- `docs` - Documentation changes
- `style` - Code style changes (formatting, semicolons, etc.)
- `refactor` - Code refactoring
- `test` - Adding or updating tests
- `chore` - Maintenance tasks
- `perf` - Performance improvements

### Examples

```
feat(admin): add bulk event deletion

Implement functionality to delete multiple events at once.
Includes confirmation dialog and loading states.

Closes #123
```

```
fix(calendar): correct timezone handling in recurring events

Fixed bug where recurring events were created in wrong timezone
when spanning daylight saving time transitions.

Fixes #456
```

```
docs(readme): update deployment instructions

Add section about MongoDB Atlas setup and environment variables.
```

### Guidelines

- Use present tense ("add feature" not "added feature")
- Use imperative mood ("move cursor to..." not "moves cursor to...")
- First line should be 72 characters or less
- Reference issues and pull requests when applicable
- Explain what and why, not how

## Pull Request Process

### Before Submitting

1. Ensure your code follows the style guidelines
2. All tests pass locally
3. Add/update documentation as needed
4. Update CHANGELOG.md if applicable
5. Rebase on latest main branch
6. No merge conflicts

### PR Description Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix (non-breaking change)
- [ ] New feature (non-breaking change)
- [ ] Breaking change
- [ ] Documentation update

## Testing
Describe the tests you ran and how to reproduce

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Comments added for complex code
- [ ] Documentation updated
- [ ] No new warnings generated
- [ ] Tests added/updated
- [ ] All tests pass
- [ ] No merge conflicts

## Screenshots (if applicable)
Add screenshots for UI changes

## Related Issues
Closes #123
```

### Review Process

1. At least one maintainer must review the PR
2. All CI checks must pass
3. No unresolved conversations
4. Maintainer approval required before merge

### After Merge

1. Delete your feature branch
2. Pull latest main
3. Close related issues if applicable

## Reporting Bugs

### Before Reporting

- Check existing issues for duplicates
- Verify the bug exists in the latest version
- Collect relevant information

### Bug Report Template

```markdown
**Description**
Clear description of the bug

**To Reproduce**
Steps to reproduce:
1. Go to '...'
2. Click on '...'
3. Scroll down to '...'
4. See error

**Expected Behavior**
What you expected to happen

**Screenshots**
If applicable, add screenshots

**Environment**
- OS: [e.g. macOS 13.0]
- Browser: [e.g. Chrome 120]
- Node.js: [e.g. 20.19.0]
- MongoDB: [e.g. 7.0.0]

**Additional Context**
Any other relevant information
```

## Suggesting Enhancements

### Enhancement Request Template

```markdown
**Is your feature request related to a problem?**
Clear description of the problem

**Proposed Solution**
Describe the solution you'd like

**Alternatives Considered**
Other solutions you've considered

**Additional Context**
Screenshots, mockups, or examples

**Priority**
- [ ] High
- [ ] Medium
- [ ] Low
```

## Project Structure

### Key Directories

- `/src/app` - Next.js pages and API routes
- `/src/components` - Reusable React components
- `/src/lib` - Utility functions and configurations
- `/src/models` - Mongoose models
- `/src/types` - TypeScript type definitions
- `/public` - Static assets
- `/tests` - Test files
- `/docs` - Project documentation
- `/scripts` - Utility scripts

### Important Files

- `vercel.json` - Vercel deployment configuration
- `package.json` - Dependencies and scripts
- `tsconfig.json` - TypeScript configuration
- `.env.local` - Environment variables (not committed)
- `README.md` - Project overview
- `CONTRIBUTING.md` - This file

## Development Tools

### Recommended VS Code Extensions

- ESLint
- Prettier
- Tailwind CSS IntelliSense
- TypeScript Error Translator
- GitLens

### Useful Commands

```bash
# Development server
npm run dev

# Build for production
npm run build

# Run production build
npm start

# Linting
npm run lint

# Testing
npm test

# Create admin user
npx tsx scripts/create-admin.ts

# Run setup
./scripts/setup.sh
```

## Questions?

If you have questions not covered in this guide:

1. Check the [README.md](README.md)
2. Review the [deployment guide](docs/deployment.md)
3. Search existing issues
4. Contact the project maintainer

## License

By contributing, you agree that your contributions will be licensed under the same license as the project.

---

Thank you for contributing to Moose Lodge #620 Event Calendar System!
