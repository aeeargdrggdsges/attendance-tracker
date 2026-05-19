import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://edtnsskiwqlagoupupbo.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVkdG5zc2tpd3FsYWdvdXB1cGJvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkxMTQ5MTAsImV4cCI6MjA5NDY5MDkxMH0.KUg2bgAHLXkyoL5GlAI-1w4egNlAyJsanlVMuW6WHzA';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
