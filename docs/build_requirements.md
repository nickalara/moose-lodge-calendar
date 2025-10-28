# Build Requirements

## Prerequisites
- Node.js v20.11.1 or higher
- npm 10.2.4 or higher
- MongoDB Atlas account (free tier)

## Environment Variables Required
```env
MONGODB_URI=mongodb+srv://...
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=<generate_random_secret>
ADMIN_USERNAME=admin
ADMIN_PASSWORD_HASH=<bcrypt_hash>
```

## Build Commands
- `npm run dev` - Development server (localhost:3000)
- `npm run build` - Production build
- `npm start` - Production server
- `npm run lint` - ESLint
- `npm test` - Run Vitest unit tests
- `npm run test:e2e` - Run Playwright E2E tests

## Successful Build Criteria
1. `npm run build` completes without errors
2. All TypeScript compilation passes
3. All ESLint checks pass
4. No console errors in browser
5. All test suites pass at 100%
6. Production bundle size < 500KB (first load)

## Testing Requirements
- Unit tests: 100% coverage (Vitest)
- Integration tests: All API routes covered
- E2E tests: Critical user flows (Playwright)
- Browser tests: UI components and interactions
- Visual regression: Screenshots validated
- Performance: p99 < 200ms for all routes

## Deployment Checklist
- [ ] MongoDB Atlas database configured
- [ ] Environment variables set in Vercel
- [ ] Initial admin user created
- [ ] All tests passing
- [ ] Build successful
- [ ] Domain configured (if applicable)
