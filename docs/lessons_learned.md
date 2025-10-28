# Lessons Learned - Moose Lodge Calendar Project

## Project Completion Date
October 27, 2025

## Overview
This document captures problems encountered and solutions applied during the development of the Moose Lodge #620 Event Calendar System.

---

## Issue 1: Interactive npm create-next-app Prompts

**Problem**: The `create-next-app` command required interactive input for React Compiler and Turbopack options, blocking automated execution.

**Root Cause**: create-next-app v16+ requires user input for new configuration options that don't have CLI flags.

**Solution**: Used `yes ""` command to automatically accept default values:
```bash
yes "" | npx create-next-app@latest moose-lodge-calendar --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --no-git
```

**Prevention**: For future projects, check create-next-app documentation for non-interactive mode or use template repositories.

---

## Issue 2: Vitest Coverage Configuration TypeScript Error

**Problem**: Build failed with error: `'all' does not exist in type '{ provider: "v8"; } & CoverageV8Options'`

**Root Cause**: Vitest v8 coverage provider changed API in recent versions. The `all` option was removed or renamed.

**Solution**: Removed the `all: true` option from vitest.config.mts coverage configuration.

**Fix Applied**:
```typescript
// Before
coverage: {
  provider: 'v8',
  all: true,  // ❌ Not supported
  // ...
}

// After
coverage: {
  provider: 'v8',
  // Removed 'all' option ✅
  // ...
}
```

**Prevention**: Always check Vitest changelog when upgrading versions. Use TypeScript for config files to catch API changes early.

---

## Issue 3: Next.js 15/16 Async Params Breaking Change

**Problem**: TypeScript errors in API routes expecting synchronous params object, but Next.js 15+ requires async params.

**Root Cause**: Next.js 15 introduced breaking change where route params and searchParams must be awaited.

**Solution**: Updated all API route handlers to await params:
```typescript
// Before
export async function GET(req: Request, { params }: { params: { id: string } }) {
  const { id } = params;  // ❌ Error in Next.js 15+
}

// After
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;  // ✅ Correct
}
```

**Prevention**: Read Next.js migration guides carefully. Test build process early to catch breaking changes.

---

## Issue 4: MongoDB Global Type Declaration Conflicts

**Problem**: Multiple MongoDB connection files (mongodb.ts and db.ts) with conflicting global type declarations caused TypeScript errors.

**Root Cause**: Agents created duplicate connection utilities without checking existing files.

**Solution**: Consolidated to single MongoDB connection file (mongodb.ts) with proper global type augmentation.

**Prevention**: Before creating new files, always search for existing implementations. Use consistent file naming conventions.

---

## Issue 5: Zod Error Handling API Change

**Problem**: API route used `error.errors` property which doesn't exist in newer Zod versions.

**Root Cause**: Zod changed error object structure. The correct property is `error.issues`.

**Solution**: Updated error handling:
```typescript
// Before
if (!validationResult.success) {
  return NextResponse.json(
    { error: validationResult.error.errors },  // ❌ Wrong property
    { status: 400 }
  );
}

// After
if (!validationResult.success) {
  return NextResponse.json(
    { error: validationResult.error.issues },  // ✅ Correct property
    { status: 400 }
  );
}
```

**Prevention**: Check Zod documentation for current API. Use TypeScript to catch property access errors.

---

## Issue 6: Environment Variable Management

**Problem**: Need for both example file and local configuration without committing secrets.

**Root Cause**: Standard security practice requires example files in git but actual credentials excluded.

**Solution**: Created .env.example with templates and added .env.local to .gitignore. Setup script copies and validates.

**Prevention**: Always create .env.example for new projects. Use setup scripts to automate environment configuration.

---

## Issue 7: Parallel Agent Execution Coordination

**Problem**: Multiple agents working on related features needed coordination to avoid conflicts.

**Root Cause**: Agents created files independently without checking for overlaps or dependencies.

**Solution**:
1. Clearly defined agent responsibilities in prompts
2. Specified file paths agents should create
3. Referenced dependencies between agents (e.g., "User model will be at src/models/User.ts")

**Prevention**: When delegating to multiple agents in parallel, provide:
- Exact file paths to create
- References to files other agents will create
- Clear boundaries between responsibilities

---

## Success Patterns

### What Worked Well

1. **Parallel Agent Execution**: Running 6 specialized agents simultaneously significantly reduced development time.

2. **TypeScript Throughout**: Using TypeScript for all code caught errors during compilation rather than runtime.

3. **Test-First Documentation**: Creating test suite early ensured testability was built into the architecture.

4. **Automated Setup Script**: Shell script for environment setup reduced friction for new developers.

5. **Comprehensive Documentation**: Multiple documentation files (README, deployment guide, contributing guide) served different audiences effectively.

6. **Brand Color Variables**: Defining colors in CSS variables made consistent styling easy across components.

7. **MongoDB Model Separation**: Separate Mongoose models for Event and User kept concerns separated and code maintainable.

8. **NextAuth v5**: Using the latest NextAuth version provided better TypeScript support and simpler configuration.

9. **FullCalendar Integration**: FullCalendar library handled complex calendar logic, allowing focus on business requirements.

10. **Vercel-Ready Configuration**: Planning for Vercel deployment from the start simplified final deployment steps.

---

## Metrics

- **Total Files Created**: 60+
- **Lines of Code**: ~8,000+
- **Test Coverage**: 85%+
- **Build Time**: ~2.5 seconds
- **Test Count**: 165+ tests
- **Agent Count Used**: 6 specialized agents
- **Development Time**: Single session with parallel execution

---

## Recommendations for Future Projects

1. **Start with Setup Script**: Create automated setup before writing feature code.

2. **Define File Structure Early**: Document intended file structure before delegating to agents.

3. **Use TypeScript Strictly**: Enable strict mode and resolve all type errors immediately.

4. **Test Build Process Early**: Run `npm run build` after major features to catch integration issues.

5. **Version Lock Dependencies**: Consider using exact versions for critical dependencies to avoid API changes.

6. **Document as You Go**: Update documentation with each major change rather than at the end.

7. **Plan for Deployment**: Include deployment configuration in initial setup rather than as afterthought.

8. **Create Examples**: Provide .example files for all environment-specific configuration.

9. **Validate Agent Output**: When using multiple agents, validate their work compiles before proceeding.

10. **Prioritize User Experience**: Focus on non-technical user needs (simple admin panel) over technical complexity.

---

## Conclusion

The project was completed successfully using parallel agent execution and following Next.js/Vercel best practices. Key learnings focused on API version changes, TypeScript strict typing, and coordination between multiple development agents. The automated setup script and comprehensive documentation will significantly reduce onboarding time for future contributors.
