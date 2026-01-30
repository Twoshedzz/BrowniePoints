# Migration to Supabase - Status and Next Steps

## What's Been Completed ✅

1. **Supabase Client Setup** (`lib/supabase.ts`)
   - Client configuration created
   - Environment variable setup configured

2. **Database Schema** (`supabase/schema.sql`)
   - Complete SQL schema with all tables
   - Row Level Security (RLS) policies
   - Triggers for updated_at timestamps

3. **Setup Documentation** (`SUPABASE_SETUP.md`)
   - Step-by-step guide for setting up Supabase
   - Environment variable instructions

4. **Deployment Configuration**
   - Vercel config (`vercel.json`)
   - Netlify config (`netlify.toml`)
   - Deployment guide (`DEPLOYMENT.md`)

## What Still Needs to Be Done ⏳

### 1. Replace Storage Layer with Supabase

The current `lib/storage.ts` uses localStorage/AsyncStorage. This needs to be replaced with Supabase database operations.

**Files to Update:**
- `lib/storage.ts` - Replace with Supabase database calls
- Keep the same interface (same function names) so existing code continues to work

**Key Changes:**
- User operations → Use Supabase Auth + profiles table
- Couple operations → Use Supabase couples table
- Task operations → Use Supabase tasks table
- Earn events → Use Supabase earn_events table
- Spend requests → Use Supabase spend_requests table

### 2. Update Authentication (`contexts/AuthContext.tsx`)

**Current:** Uses localStorage-based user management
**New:** Use Supabase Auth (email/password authentication)

**Key Changes:**
- `signUp` → Use `supabase.auth.signUp()`
- `signIn` → Use `supabase.auth.signInWithPassword()`
- `signOut` → Use `supabase.auth.signOut()`
- Session management → Use Supabase session
- User profile → Create/update in profiles table

### 3. Test Everything

After migration:
- Test sign up/sign in
- Test couple creation/joining
- Test task creation
- Test earning/spending points
- Test with two different accounts (simulating you and your partner)

## Migration Strategy

### Option 1: Complete Replacement (Recommended)

Replace `lib/storage.ts` entirely with Supabase implementation. This is cleaner but requires testing everything.

### Option 2: Feature Flag Approach

Keep both implementations and use a flag to switch between them. More code but safer for gradual migration.

## Next Steps

1. **Set up Supabase project** (follow `SUPABASE_SETUP.md`)
2. **Run the database schema** (SQL in `supabase/schema.sql`)
3. **Replace storage layer** (update `lib/storage.ts`)
4. **Update authentication** (update `contexts/AuthContext.tsx`)
5. **Test thoroughly**
6. **Deploy to Vercel/Netlify** (follow `DEPLOYMENT.md`)

## Notes

- The storage interface should remain the same where possible (same function names, return types)
- This ensures minimal changes to existing screens/app logic
- Authentication changes will require updating the AuthContext
- All database operations are protected by Row Level Security (RLS) policies
