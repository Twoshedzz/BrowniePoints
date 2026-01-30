-- Verify the trigger is set up correctly
-- Run this to check if the trigger and function exist

-- Check if the function exists
SELECT 
    routine_name,
    routine_type,
    routine_schema
FROM information_schema.routines
WHERE routine_name = 'handle_new_user';

-- Check if the trigger exists (might not show triggers on auth schema)
SELECT 
    trigger_name,
    event_manipulation,
    event_object_table,
    event_object_schema,
    action_timing,
    action_statement
FROM information_schema.triggers
WHERE trigger_name = 'on_auth_user_created' OR event_object_table = 'users';
