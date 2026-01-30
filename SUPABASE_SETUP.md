# Supabase Setup Guide

This guide will help you set up Supabase for the Brownie Points app.

## Prerequisites

- A Supabase account (you mentioned you already have one)
- Access to your Supabase project dashboard

## Step 1: Create a New Supabase Project (or use existing)

1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Create a new project (or use an existing one)
3. Wait for the project to be provisioned (takes a few minutes)

## Step 2: Set Up the Database Schema

1. In your Supabase project, go to the **SQL Editor**
2. Open the file `supabase/schema.sql` from this repository
3. Copy the entire SQL content
4. Paste it into the SQL Editor
5. Click **Run** to execute the SQL
6. Verify that all tables were created successfully (check the Table Editor)

## Step 3: Get Your API Keys

1. Go to **Settings** → **API** in your Supabase project
2. You'll need:
   - **Project URL** (looks like: `https://xxxxx.supabase.co`)
   - **anon/public key** (starts with `eyJ...`)

## Step 4: Set Up Environment Variables

### For Local Development

Create a `.env.local` file in the root of the project (this file is gitignored):

```bash
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

### For Production (Vercel/Netlify)

You'll set these as environment variables in your hosting platform's dashboard (see deployment guides).

## Step 5: Enable Email Authentication (Recommended)

1. Go to **Authentication** → **Providers** in Supabase
2. Enable **Email** provider
3. Configure email templates if needed (optional)
4. For development, you can disable "Confirm email" to make testing easier

## Step 6: Test the Connection

After setting up environment variables, run:

```bash
npm start
```

The app should connect to Supabase. Check the browser console for any connection errors.

## Troubleshooting

- **"Supabase URL and/or Anon Key are missing"**: Make sure your `.env.local` file exists and has the correct variable names
- **RLS (Row Level Security) errors**: Make sure you ran the schema SQL and that the user is authenticated
- **Connection errors**: Verify your Supabase URL and keys are correct

## Security Notes

- The `anon` key is safe to use in client-side code (it's protected by Row Level Security policies)
- Never commit your `.env.local` file to git (it's in .gitignore)
- For production, always use environment variables, never hardcode keys
