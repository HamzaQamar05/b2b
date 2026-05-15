import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const supabase = getSupabaseAdmin();
    const { data: business, error: bErr } = await supabase.from('businesses').select('id').eq('slug', body.businessSlug).single();
    if (bErr || !business) return NextResponse.json({ error: 'Business not found' }, { status: 404 });
    const { data, error } = await supabase.from('feedback').insert({
      business_id: business.id,
      tag: body.tag || 'positive',
      message: body.message || 'No message provided'
    }).select('*').single();
    if (error) throw error;
    return NextResponse.json({ data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
