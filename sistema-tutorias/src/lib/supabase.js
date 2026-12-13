import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

const supabaseConfigured =
  Boolean(supabaseUrl) &&
  Boolean(supabaseKey) &&
  !supabaseUrl.includes('TU-PROJECT-REF') &&
  !supabaseKey.includes('TU_CLAVE')

const supabase = supabaseConfigured
  ? createClient(supabaseUrl, supabaseKey)
  : null

export { supabase, supabaseConfigured }