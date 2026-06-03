import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { supabaseServer as supabase } from '@/lib/supabase-server';

export async function POST(req: NextRequest) {
  const { password } = await req.json();

  if (!password || password.length < 8) {
    return NextResponse.json(
      { error: 'Password must be at least 8 characters' },
      { status: 400 }
    );
  }

  const hash = await bcrypt.hash(password, 12);
  const salt = crypto.randomUUID();

  const { error: hashError } = await supabase
    .from('settings')
    .upsert({ key: 'master_password_hash', value: hash });

  const { error: saltError } = await supabase
    .from('settings')
    .upsert({ key: 'pbkdf2_salt', value: salt });

  if (hashError || saltError) {
    return NextResponse.json({ error: 'Failed to save settings' }, { status: 500 });
  }

  return NextResponse.json({ success: true, salt });
}
