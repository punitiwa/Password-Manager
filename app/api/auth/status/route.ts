import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET() {
  const { data, error } = await supabase
    .from('settings')
    .select('value')
    .eq('key', 'master_password_hash')
    .single();

  if (error || !data) {
    return NextResponse.json({ isSetup: false });
  }
  return NextResponse.json({ isSetup: true });
}
