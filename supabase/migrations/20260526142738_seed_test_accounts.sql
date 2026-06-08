
/*
  # Seed Test Accounts

  Creates test doctor and patient accounts in Supabase Auth
  and their corresponding profile/doctor records.

  Note: Admin is handled client-side with hardcoded credentials.
  Doctor: doctor@med.kg / doctor123
  Patient: patient@med.kg / patient123
*/

-- We'll create profiles for seeded users via a function
-- Actual auth users must be created via the Supabase Auth API or dashboard
-- This migration just ensures the profiles table is ready

-- Create a function to auto-create profile on user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO profiles (id, email, role, name, phone)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'role', 'patient'),
    COALESCE(NEW.raw_user_meta_data->>'name', ''),
    COALESCE(NEW.raw_user_meta_data->>'phone', '')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger on auth.users insert
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
