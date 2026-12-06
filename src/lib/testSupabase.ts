
import { supabase } from './supabase';

export async function testSupabaseConnection() {
  const { data, error } = await supabase
    .from('songs')
    .select('id')
    .limit(1);

  if (error) {
    console.error('Supabase connection error:', error.message);
    return;
  }

  console.log('Supabase connection successful!');
  console.log('Songs:', data);
}
