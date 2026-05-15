import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const supabase = getSupabaseAdmin();
    const businessSlug = String(body.businessSlug || "the-local-spot").trim();

    console.log("QUEUE BODY:", body);
    console.log("BUSINESS SLUG USED:", businessSlug);

    const { data: business, error: bErr } = await supabase
      .from("businesses")
      .select("id, name, slug")
      .eq("slug", businessSlug)
      .maybeSingle();

    console.log("BUSINESS FOUND:", business, bErr);
    if (bErr || !business) {
      return NextResponse.json(
        { error: `Business not found for slug: ${businessSlug}` },
        { status: 404 },
      );
    }
    const { data, error } = await supabase
      .from("queue_entries")
      .insert({
        business_id: business.id,
        customer_name: body.customerName || "Guest",
        phone: body.phone || "",
        party_size: Number(body.partySize || 1),
        notes: body.notes || null,
        status: "waiting",
      })
      .select("*")
      .single();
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
    const { data, error } = await supabase
      .from("queue_entries")
      .update({ status: body.status })
      .eq("id", body.id)
      .select("*")
      .single();
    if (error) throw error;
    return NextResponse.json({ data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const body = await req.json();
    const supabase = getSupabaseAdmin();

    const { error } = await supabase
      .from("queue_entries")
      .delete()
      .eq("id", body.id);

    if (error) throw error;

    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
