# Moose Lodge #620 Event Calendar System

A comprehensive event management system for Moose Lodge #620 built with Next.js, React, TypeScript, and MongoDB.

## Features

### Admin Panel
- **Event Management**: Create, edit, and delete events with an intuitive interface
- **Recurring Events**: Support for weekly and custom recurring patterns
- **Event Types**: Categorize events (Bingo, Meeting, Social, Fundraiser, Sports, etc.)
- **Authentication**: Secure admin access with NextAuth
- **Validation**: Robust form validation using Zod and React Hook Form
- **Series Management**: Delete individual events or entire series

### Event Features
- Date and time scheduling
- Event descriptions and locations
- Recurring event patterns:
  - Weekly recurrence (same day each week)
  - Custom recurrence (select specific days of the week)
  - Multiple occurrences per day
- Preview of generated recurring dates
- Event filtering by date range

## Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript
- **UI**: Tailwind CSS
- **Forms**: React Hook Form + Zod validation
- **Authentication**: NextAuth v5
- **Database**: MongoDB with Mongoose
- **Date Handling**: date-fns
- **Calendar**: FullCalendar (for public view)

## Project Structure

```
src/
├── app/
│   ├── admin/              # Admin dashboard
│   │   └── page.tsx        # Event management interface
│   ├── api/
│   │   ├── auth/           # Authentication endpoints
│   │   └── events/         # Event CRUD API
│   │       └── route.ts
│   ├── login/              # Login page
│   └── page.tsx            # Public calendar view
├── components/
│   ├── admin/
│   │   ├── EventForm.tsx   # Event creation/edit form
│   │   └── EventList.tsx   # Event list with actions
│   ├── calendar/           # Calendar display components
│   └── layout/             # Layout components
├── lib/
│   ├── auth.ts             # NextAuth configuration
│   ├── events.ts           # Event helper functions
│   ├── mongodb.ts          # Database connection
│   └── recurrence.ts       # Recurring event logic
└── models/
    ├── Event.ts            # Event model and schemas
    └── User.ts             # User model
```

## Quick Start

### Automated Setup (Recommended)

1. Clone the repository:
```bash
git clone <repository-url>
cd moose-lodge-calendar
```

2. Run the setup script:
```bash
./scripts/setup.sh
```

The setup script will:
- Check Node.js and npm installation
- Create `.env.local` from template if needed
- Verify environment variables
- Install dependencies
- Test MongoDB connection
- Offer to create an admin user
- Optionally seed sample events

3. Start the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) to view the calendar

5. Access the admin panel at [http://localhost:3000/admin](http://localhost:3000/admin)

### Manual Setup

If you prefer manual setup or need more control:

#### Prerequisites

- Node.js 20.19+
- MongoDB (local or MongoDB Atlas)
- npm or yarn

#### Installation Steps

1. Clone the repository:
```bash
git clone <repository-url>
cd moose-lodge-calendar
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env.local
```

Edit `.env.local` with your configuration:
```env
MONGODB_URI=mongodb://localhost:27017/moose-lodge-calendar
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-here
```

Generate a secure `NEXTAUTH_SECRET`:
```bash
openssl rand -base64 32
```

4. Create an admin user:
```bash
npx tsx scripts/create-admin.ts
```

Follow the prompts to create your admin credentials.

5. Run the development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) to view the calendar

7. Access the admin panel at [http://localhost:3000/admin](http://localhost:3000/admin)

## Environment Variables

Required environment variables:

| Variable | Description | Example |
|----------|-------------|---------|
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/moose-lodge-calendar` |
| `NEXTAUTH_URL` | Application URL | `http://localhost:3000` |
| `NEXTAUTH_SECRET` | Random secret for session encryption | Generate with `openssl rand -base64 32` |

Optional environment variables:

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | `development` |

## API Endpoints

### Events API

**GET /api/events**
- Fetch all events (optionally filter by date range)
- Query params: `start`, `end` (ISO date strings)
- Public access

**POST /api/events**
- Create new event(s)
- Requires admin authentication
- Automatically generates recurring events if configured

**PUT /api/events**
- Update existing event
- Requires admin authentication
- Body: Event object with `_id`

**DELETE /api/events**
- Delete event or series
- Requires admin authentication
- Query params: `id`, `deleteType` (single|series), `seriesId`

### Authentication API

**POST /api/auth/[...nextauth]**
- NextAuth authentication endpoints

**GET /api/auth/session**
- Get current session

## Admin Panel Usage

### Creating Events

1. Navigate to `/admin`
2. Click "Add New Event"
3. Fill out the event form:
   - Required: Title, Date, Start Time, End Time, Event Type
   - Optional: Description, Location
4. For recurring events:
   - Check "Recurring Event"
   - Select pattern (Weekly or Custom)
   - Set end date
   - Preview generated dates
5. Click "Create Event"

### Editing Events

1. Click "Edit" on any event in the list
2. Modify event details
3. Click "Update Event"

### Deleting Events

1. Click "Delete" on any event
2. For recurring events, choose:
   - Delete only this event
   - Delete all events in series
3. Confirm deletion

## Validation Rules

- **Title**: Required, max 200 characters
- **Description**: Max 1000 characters
- **Date**: Must be today or future date
- **Times**: Valid HH:MM format, end time must be after start time
- **Event Type**: Must be one of predefined types
- **Location**: Max 200 characters
- **Recurring Events**: Must have an end date

## Testing

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm test -- --watch

# Run tests with coverage
npm test -- --coverage
```

### Test Structure

```
tests/
├── unit/              # Unit tests for utilities and helpers
├── integration/       # API endpoint tests
└── e2e/              # End-to-end tests with Playwright
```

## Development

### Build for Production

```bash
npm run build
npm start
```

### Linting

```bash
npm run lint
```

### Development Tips

- Use the admin panel at `/admin` for event management
- Check the browser console for detailed error messages
- Review API responses in the Network tab
- MongoDB data can be viewed in MongoDB Compass or Atlas

## Deployment

### Production Deployment to Vercel

For detailed deployment instructions, see [docs/deployment.md](docs/deployment.md)

Quick deployment steps:

1. Push your code to a Git repository (GitHub, GitLab, or Bitbucket)
2. Sign up for [Vercel](https://vercel.com) and [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
3. Import your repository in Vercel
4. Set environment variables in Vercel:
   - `MONGODB_URI` - Your MongoDB Atlas connection string
   - `NEXTAUTH_URL` - Your production URL
   - `NEXTAUTH_SECRET` - Generated secure secret
5. Deploy!

See the [complete deployment guide](docs/deployment.md) for:
- MongoDB Atlas setup
- Environment variable configuration
- Custom domain setup
- Post-deployment verification
- Troubleshooting

### Environment-Specific Configurations

**Development**
```env
MONGODB_URI=mongodb://localhost:27017/moose-lodge-calendar
NEXTAUTH_URL=http://localhost:3000
```

**Production**
```env
MONGODB_URI=mongodb+srv://<YOUR_USERNAME>:<YOUR_PASSWORD>@<cluster-name>.mongodb.net/moose-lodge-calendar
NEXTAUTH_URL=https://calendar.mooselodge620.org
```

## Security Considerations

- Change default admin password immediately
- Use strong NEXTAUTH_SECRET in production
- Use HTTPS in production
- Implement rate limiting on auth endpoints
- Regular security updates for dependencies

## Future Enhancements

- Email notifications for events
- User role management
- Event categories and tags
- Event attendance tracking
- Public event submission requests
- Calendar export (iCal)
- Mobile app integration

## License

Copyright 2025 Moose Lodge #620. All rights reserved.

## Support

For issues or questions, contact the lodge administrator.
