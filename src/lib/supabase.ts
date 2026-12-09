import { createClient } from '@supabase/supabase-js';

// Publishable (public) key - browser me use karna safe hai.
const SUPABASE_URL = 'https://aqrovmchteluqfhurerm.supabase.co';
const SUPABASE_KEY = 'sb_publishable_pyjT45br9H_lx2OMp5wFXw_lpYVL1Yp';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);