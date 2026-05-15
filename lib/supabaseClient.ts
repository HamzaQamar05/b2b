import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !anon) {
  console.warn('Missing Supabase public env vars. Add them in .env.local or Vercel.');
}

export const supabase = createClient(url || 'https://example.supabase.co', anon || 'demo-key');
