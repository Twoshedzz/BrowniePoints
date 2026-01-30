# Deployment Guide

This guide covers deploying the Brownie Points app to Vercel or Netlify.

## Prerequisites

- Supabase project set up (see `SUPABASE_SETUP.md`)
- GitHub repository with your code
- Account on Vercel or Netlify (free tier works fine)

## Deploying to Vercel (Recommended)

### Step 1: Create Vercel Account

1. Go to [vercel.com](https://vercel.com)
2. Sign up with your GitHub account (recommended for easy integration)

### Step 2: Import Your Project

1. Click **"Add New"** → **"Project"**
2. Import your `BrowniePoints` repository from GitHub
3. Vercel will automatically detect the project

### Step 3: Configure Build Settings

Vercel should auto-detect the settings, but verify:

- **Framework Preset**: Other (or leave blank)
- **Root Directory**: `./` (root)
- **Build Command**: `npx expo export --platform web`
- **Output Directory**: `dist`
- **Install Command**: `npm install`

The `vercel.json` file in the repo should handle this automatically.

### Step 4: Set Environment Variables

1. In your Vercel project settings, go to **Settings** → **Environment Variables**
2. Add the following variables:
   - `EXPO_PUBLIC_SUPABASE_URL` - Your Supabase project URL
   - `EXPO_PUBLIC_SUPABASE_ANON_KEY` - Your Supabase anon key
3. Make sure to add them for **Production**, **Preview**, and **Development** environments
4. Click **Save**

### Step 5: Deploy

1. Click **"Deploy"**
2. Wait for the build to complete (usually 2-5 minutes)
3. Your app will be available at `https://your-project.vercel.app`

### Step 6: Custom Domain (Optional)

1. Go to **Settings** → **Domains**
2. Add your custom domain if desired

## Deploying to Netlify

### Step 1: Create Netlify Account

1. Go to [netlify.com](https://netlify.com)
2. Sign up with your GitHub account

### Step 2: Import Your Project

1. Click **"Add new site"** → **"Import an existing project"**
2. Choose **GitHub** and select your `BrowniePoints` repository
3. Netlify will detect the `netlify.toml` configuration file

### Step 3: Configure Build Settings

The `netlify.toml` file should handle this, but verify:

- **Build command**: `npx expo export --platform web`
- **Publish directory**: `dist`
- **Base directory**: `./` (leave blank)

### Step 4: Set Environment Variables

1. Go to **Site settings** → **Environment variables**
2. Add the following variables:
   - `EXPO_PUBLIC_SUPABASE_URL` - Your Supabase project URL
   - `EXPO_PUBLIC_SUPABASE_ANON_KEY` - Your Supabase anon key
3. Click **Save**

### Step 5: Deploy

1. Click **"Deploy site"**
2. Wait for the build to complete
3. Your app will be available at `https://your-project.netlify.app`

### Step 6: Custom Domain (Optional)

1. Go to **Domain settings**
2. Add your custom domain

## Testing the Deployment

After deployment:

1. Visit your deployed URL
2. Try signing up/logging in
3. Verify data persists (create a couple, add tasks, etc.)
4. Test with your partner on a different device/browser

## Troubleshooting

### Build Fails

- **Error: "Command not found"**: Make sure Node.js version is 20+ (check in build logs)
- **Error: "Cannot find module"**: Run `npm install` locally and commit `package-lock.json`
- **Error: "Expo not found"**: Ensure dependencies are installed (check `package.json`)

### Environment Variables Not Working

- Make sure variable names start with `EXPO_PUBLIC_` (required for Expo web)
- Verify variables are set for the correct environment (Production/Preview)
- Redeploy after changing environment variables

### Routing Issues (404 errors)

- Both Vercel and Netlify configs include SPA routing fallbacks
- If you see 404s on routes, check that the redirect rules are in place
- For Vercel: Check `vercel.json` rewrites
- For Netlify: Check `netlify.toml` redirects

### Supabase Connection Errors

- Verify your Supabase URL and key are correct in environment variables
- Check browser console for specific error messages
- Verify Row Level Security (RLS) policies are set up in Supabase

## Continuous Deployment

Both platforms support automatic deployments:

- **Vercel**: Automatically deploys on every push to `main` branch
- **Netlify**: Automatically deploys on every push to `main` branch (configurable)

Preview deployments are created for pull requests automatically.

## Cost

Both Vercel and Netlify offer generous free tiers:
- **Vercel**: Free tier includes 100GB bandwidth, unlimited deployments
- **Netlify**: Free tier includes 100GB bandwidth, 300 build minutes/month

For a couples app, the free tier should be more than sufficient.
