const { createClient } = require('@supabase/supabase-js');

// WARNING: this script uses the project's public (anon) key to create a test user in Supabase.
// Run locally to create the trial user: from workspace root:
//   node backend/scripts/create_trial_user.js

const SUPABASE_URL = 'https://slxyuxdfwdjvamuewmbs.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNseHl1eGRmd2RqdmFtdWV3bWJzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQyMzc3MDUsImV4cCI6MjA3OTgxMzcwNX0.4L1Dp_xrnMe4iJQBzMEi-koXhDHaJwBUXEMkSyLD17s';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Trial credentials - change if you want a different email/password
const email = 'trial+overclock@example.com';
const password = 'TrialPass123!';

(async () => {
  try {
    console.log('Creating trial user:', email);
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) {
      console.error('Signup error:', error.message || error);
      // If user already exists, Supabase returns an error; still print the message so you can act on it.
      process.exitCode = 1;
      return;
    }

    console.log('Signup response:', data);
    console.log('Trial credentials:');
    console.log('  email:   %s', email);
    console.log('  password:%s', password);
  console.log('\nNow open your frontend dashboard at index.html and sign in with those credentials.');
  } catch (err) {
    console.error('Unexpected error:', err);
    process.exitCode = 2;
  }
})();
