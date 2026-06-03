import { NextRequest, NextResponse } from 'next/server';
import { supabaseServer as supabase } from '@/lib/supabase-server';

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { title, username, encrypted_password, url, category, notes } = await req.json();

  const { data, error } = await supabase
    .from('passwords')
    .update({
      title,
      username,
      encrypted_password,
      url,
      category,
      notes,
      updated_at: new Date().toISOString(),
    })
    .eq('id', params.id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json(data);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { error } = await supabase
    .from('passwords')
    .delete()
    .eq('id', params.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ success: true });
}
