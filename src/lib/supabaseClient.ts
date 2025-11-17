import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;


// Verificaciones de configuración
if (!supabaseUrl) {
  console.error('❌ Error: VITE_SUPABASE_URL no está configurada en .env');
  throw new Error('Falta configuración de Supabase - verifica .env');
}

if (!supabaseAnonKey) {
  console.error('❌ Error: VITE_SUPABASE_ANON_KEY no está configurada en .env');
  throw new Error('Falta configuración de Supabase - verifica .env');
}

console.log('✅ Supabase inicializado correctamente');

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
