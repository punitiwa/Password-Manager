import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabase-server';

// Must be dynamic — never cache this response
export const dynamic = 'force-dynamic';

export async function GET() {
  const { data, error } = await supabaseServer
    .from('settings')
    .select('value')
    .eq('key', 'master_password_hash')
    .single();

  if (error || !data) {
    return NextResponse.json({ isSetup: false });
  }
  return NextResponse.json({ isSetup: true });
}
