# Moose Lodge #620 Event Calendar System

## Project Overview
Single-page web application with dynamic event calendar for Garden Grove Moose Lodge #620. Allows non-technical staff to manage lodge events through an admin interface.

## Technical Stack
- **Frontend**: Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, shadcn/ui, FullCalendar
- **Backend**: Next.js API Routes, MongoDB Atlas, Mongoose ODM
- **Auth**: NextAuth.js v5 with credentials provider
- **Testing**: Vitest, Playwright, React Testing Library
- **Deployment**: Vercel (free tier)

## Key Features
1. Public calendar view (monthly/weekly/daily)
2. Single-page layout with sections: Hero, Calendar, About, Hours, Location, Contact
3. Admin panel for event CRUD operations
4. Recurring events (weekly and custom patterns)
5. Mobile-responsive design with lodge branding

## Architecture
- App Router with TypeScript
- API routes for events and authentication
- MongoDB collections: Events, Users
- Client-side calendar rendering with server-side data fetching
- Protected admin routes with NextAuth middleware

## Brand Colors
- Primary: Red (#CC0000)
- Secondary: Blue (#003366)
- Accent: Gold (#FFD700)
- Background: White (#FFFFFF)
- Text: Dark Gray (#333333)

## Contact Information
- Lodge: Garden Grove Moose Lodge #620
- Address: 9901 Bixby Ave, Garden Grove, CA 92841
- Phone: 714-539-0477
- Email: Lodge620@mooseunits.org
