import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const supabase = getSupabaseAdmin();
    const { data: business, error: bErr } = await supabase.from('businesses').select('id').eq('slug', body.businessSlug).single();
    if (bErr || !business) return NextResponse.json({ error: 'Business not found' }, { status: 404 });
    const { data, error } = await supabase.from('bookings').insert({
      business_id: business.id,
      customer_name: body.customerName || 'Guest',
      phone: body.phone || '',
      service_name: body.serviceName || 'Standard Service',
      booking_time: body.bookingTime,
      status: 'pending'
    }).select('*').single();
    if (error) throw error;
    return NextResponse.json({ data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase.from('bookings').update({ status: body.status }).eq('id', body.id).select('*').single();
    if (error) throw error;
    return NextResponse.json({ data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
