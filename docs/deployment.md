# Deployment Guide

This guide covers deploying the Moose Lodge #620 Event Calendar System to Vercel with MongoDB Atlas.

## Table of Contents

- [Pre-Deployment Checklist](#pre-deployment-checklist)
- [MongoDB Atlas Setup](#mongodb-atlas-setup)
- [Vercel Setup](#vercel-setup)
- [Environment Variables](#environment-variables)
- [Domain Configuration](#domain-configuration-optional)
- [Post-Deployment Verification](#post-deployment-verification)
- [Troubleshooting](#troubleshooting)

## Pre-Deployment Checklist

Before deploying, ensure you have:

- [ ] A Vercel account (free tier works for small deployments)
- [ ] A MongoDB Atlas account (free tier available)
- [ ] All code committed to a Git repository (GitHub, GitLab, or Bitbucket)
- [ ] Production environment variables prepared
- [ ] Admin credentials ready to create
- [ ] Domain name (optional, Vercel provides a free subdomain)

## MongoDB Atlas Setup

### 1. Create a MongoDB Atlas Account

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Sign up for a free account or log in
3. Create a new organization (or use existing)

### 2. Create a Cluster

1. Click "Build a Database"
2. Choose "M0 FREE" tier (sufficient for small deployments)
3. Select your cloud provider and region (choose closest to your users)
   - Recommended: AWS us-east-1 (matches Vercel's iad1 region)
4. Name your cluster (e.g., "moose-lodge-prod")
5. Click "Create"

### 3. Configure Database Access

1. Navigate to "Database Access" in the left sidebar
2. Click "Add New Database User"
3. Choose "Password" authentication
4. Create a username and strong password
   - Save these credentials securely
5. Set privileges to "Read and write to any database"
6. Click "Add User"

### 4. Configure Network Access

1. Navigate to "Network Access" in the left sidebar
2. Click "Add IP Address"
3. Click "Allow Access from Anywhere" (0.0.0.0/0)
   - This is required for Vercel's serverless functions
   - Note: MongoDB Atlas has built-in authentication, so this is secure
4. Click "Confirm"

### 5. Get Connection String

1. Navigate to "Database" in the left sidebar
2. Click "Connect" on your cluster
3. Choose "Connect your application"
4. Select "Node.js" driver and version "4.1 or later"
5. Copy the connection string
   - Format: `mongodb+srv://<username>:<password>@<cluster-name>.mongodb.net/?retryWrites=true&w=majority`
6. Replace `<password>` with your database user password
7. Add your database name after the `/`:
   - Example: `mongodb+srv://<YOUR_USERNAME>:<YOUR_PASSWORD>@cluster0.xxxxx.mongodb.net/moose-lodge-calendar?retryWrites=true&w=majority`

## Vercel Setup

### 1. Install Vercel CLI (Optional)

For local testing and deployment:

```bash
npm install -g vercel
```

### 2. Deploy via Vercel Dashboard

1. Go to [Vercel](https://vercel.com)
2. Sign up or log in
3. Click "Add New Project"
4. Import your Git repository
   - Authorize Vercel to access your repositories
   - Select the moose-lodge-calendar repository
5. Configure project:
   - **Framework Preset**: Next.js (auto-detected)
   - **Root Directory**: ./ (leave as default)
   - **Build Command**: `npm run build` (auto-detected)
   - **Output Directory**: .next (auto-detected)
   - **Install Command**: `npm install` (auto-detected)

### 3. Configure Build Settings

Vercel should automatically detect your Next.js configuration. The `vercel.json` file in the project root provides additional configuration:

- Sets serverless function region to `iad1` (US East)
- Configures API route timeout to 10 seconds
- Disables caching for API routes

## Environment Variables

### Required Environment Variables

Add these environment variables in Vercel:

1. In your Vercel project, go to "Settings" > "Environment Variables"
2. Add the following variables:

| Variable | Value | Environment |
|----------|-------|-------------|
| `MONGODB_URI` | Your MongoDB Atlas connection string | Production, Preview, Development |
| `NEXTAUTH_URL` | Your production URL (e.g., `https://calendar.mooselodge620.org`) | Production |
| `NEXTAUTH_URL` | Auto-generated Vercel URL | Preview, Development |
| `NEXTAUTH_SECRET` | Random 32+ character string | Production, Preview, Development |

### Generating NEXTAUTH_SECRET

Generate a secure secret using one of these methods:

**Method 1: OpenSSL**
```bash
openssl rand -base64 32
```

**Method 2: Node.js**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

**Method 3: Online Generator**
Visit [generate-secret.now.sh/32](https://generate-secret.now.sh/32)

### Environment Variable Settings

For each variable:
1. Click "Add New"
2. Enter the variable name
3. Enter the value
4. Select environments (Production, Preview, Development)
5. Click "Save"

**Important**: After adding all environment variables, redeploy your application.

## Domain Configuration (Optional)

### Using Vercel Subdomain

Vercel automatically provides a subdomain:
- Format: `your-project-name.vercel.app`
- No additional configuration needed
- Free SSL certificate included

### Using Custom Domain

1. Go to your Vercel project settings
2. Navigate to "Domains"
3. Click "Add"
4. Enter your domain (e.g., `calendar.mooselodge620.org`)
5. Follow Vercel's instructions to configure DNS:
   - **A Record**: Point to Vercel's IP (76.76.21.21)
   - **CNAME**: Point to `cname.vercel-dns.com`
6. Wait for DNS propagation (can take up to 48 hours)
7. Vercel automatically provisions SSL certificate

### Update NEXTAUTH_URL

After domain configuration:
1. Update `NEXTAUTH_URL` environment variable
2. Set to your custom domain (e.g., `https://calendar.mooselodge620.org`)
3. Redeploy the application

## Post-Deployment Verification

### 1. Verify Deployment Success

1. Check Vercel deployment logs for errors
2. Visit your deployment URL
3. Verify the public calendar page loads

### 2. Create Admin User

Run the setup script locally or use MongoDB Atlas:

**Method 1: Local Script**
```bash
# Set production environment variables locally
export MONGODB_URI="your-production-mongodb-uri"
npm install
npx tsx scripts/create-admin.ts
```

**Method 2: MongoDB Atlas Console**
1. Go to MongoDB Atlas > Collections
2. Select your database > users collection
3. Click "Insert Document"
4. Add the following (replace values):
```json
{
  "username": "admin",
  "email": "admin@mooselodge620.org",
  "password": "$2a$10$YourBcryptHashHere",
  "role": "admin",
  "createdAt": {"$date": "2025-01-15T00:00:00.000Z"},
  "updatedAt": {"$date": "2025-01-15T00:00:00.000Z"}
}
```

To generate a bcrypt hash for "your-password":
```bash
node -e "console.log(require('bcryptjs').hashSync('your-password', 10))"
```

**Method 3: Setup Script**
```bash
# Run the setup script after deployment
./scripts/setup.sh
```

### 3. Test Admin Login

1. Navigate to `/login`
2. Enter admin credentials
3. Verify redirect to `/admin`
4. Test creating, editing, and deleting events

### 4. Test Public Calendar

1. Navigate to home page (`/`)
2. Verify events display correctly
3. Test calendar navigation
4. Verify responsive design on mobile

### 5. Test API Endpoints

Test key endpoints:

**Check Events API**
```bash
curl https://your-domain.vercel.app/api/events
```

**Verify Authentication**
```bash
curl https://your-domain.vercel.app/api/auth/session
```

### 6. Seed Sample Events (Optional)

After admin creation, log in and create sample events to verify functionality:

1. Create a single event
2. Create a recurring weekly event
3. Create a custom recurring event
4. Edit an event
5. Delete an event
6. Delete a series

## Troubleshooting

### Build Failures

**Error**: "Module not found"
- **Solution**: Ensure all dependencies are in `package.json`
- Run `npm install` locally and commit `package-lock.json`

**Error**: "Environment variable not found"
- **Solution**: Check environment variables in Vercel settings
- Ensure variables are set for correct environments

### Database Connection Issues

**Error**: "MongoServerError: Authentication failed"
- **Solution**: Verify MongoDB credentials in connection string
- Check database user has correct permissions

**Error**: "Connection timeout"
- **Solution**: Verify network access allows 0.0.0.0/0
- Check connection string format is correct

**Error**: "Cannot connect to database"
- **Solution**: Test connection string locally first
- Ensure database name is included in URI

### Authentication Issues

**Error**: "NextAuth configuration error"
- **Solution**: Verify `NEXTAUTH_URL` matches deployment URL
- Check `NEXTAUTH_SECRET` is set and sufficiently long (32+ characters)

**Error**: "Cannot sign in"
- **Solution**: Verify admin user exists in database
- Check password hash is correctly formatted bcrypt hash

### Performance Issues

**Issue**: Slow API responses
- **Solution**: Check MongoDB Atlas cluster region matches Vercel region
- Consider upgrading MongoDB cluster tier
- Review database indexes

**Issue**: Function timeouts
- **Solution**: Increase `maxDuration` in `vercel.json`
- Optimize database queries
- Add database indexes

### Deployment Updates

To deploy updates:

1. Commit changes to Git repository
2. Push to main branch
3. Vercel automatically deploys
4. Monitor deployment logs
5. Test changes on production

**Manual Deployment**
```bash
vercel --prod
```

## Production Best Practices

### Security

1. Change default admin password immediately
2. Use strong, unique `NEXTAUTH_SECRET`
3. Enable two-factor authentication on Vercel and MongoDB Atlas
4. Regularly update dependencies
5. Monitor security advisories
6. Review Vercel access logs regularly

### Monitoring

1. Set up Vercel deployment notifications (email, Slack)
2. Monitor MongoDB Atlas performance metrics
3. Set up alerts for high error rates
4. Review logs weekly
5. Monitor database storage usage

### Backups

1. Enable MongoDB Atlas continuous backups
2. Test backup restoration process
3. Document backup/restore procedures
4. Keep backups for at least 30 days

### Performance

1. Monitor Vercel analytics
2. Review serverless function execution times
3. Add database indexes for frequently queried fields
4. Consider CDN for static assets
5. Optimize image sizes

### Updates

1. Test updates in Preview deployments first
2. Use Vercel's branch-based deployments
3. Keep dependencies up to date
4. Document all configuration changes
5. Maintain changelog

## Support and Resources

### Documentation Links

- [Next.js Deployment](https://nextjs.org/docs/deployment)
- [Vercel Documentation](https://vercel.com/docs)
- [MongoDB Atlas Documentation](https://docs.atlas.mongodb.com/)
- [NextAuth.js Documentation](https://next-auth.js.org/)

### Getting Help

For deployment issues:
1. Check Vercel deployment logs
2. Review MongoDB Atlas logs
3. Consult project documentation
4. Contact Moose Lodge administrator

## Rollback Procedure

If deployment issues occur:

1. In Vercel dashboard, go to "Deployments"
2. Find last working deployment
3. Click "..." menu > "Promote to Production"
4. Verify rollback successful
5. Investigate and fix issue in development
6. Redeploy when ready
