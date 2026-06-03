import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { supabaseServer as supabase } from '@/lib/supabase-server';

export async function POST(req: NextRequest) {
  const { password } = await req.json();

  const { data: hashData } = await supabase
    .from('settings')
    .select('value')
    .eq('key', 'master_password_hash')
    .single();

  const { data: saltData } = await supabase
    .from('settings')
    .select('value')
    .eq('key', 'pbkdf2_salt')
    .single();

  if (!hashData || !saltData) {
    return NextResponse.json({ error: 'Vault not set up' }, { status: 400 });
  }

  const isValid = await bcrypt.compare(password, hashData.value);
  if (!isValid) {
    return NextResponse.json({ error: 'Invalid password' }, { status: 401 });
  }

  return NextResponse.json({ success: true, salt: saltData.value });
}
