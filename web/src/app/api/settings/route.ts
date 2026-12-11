import { NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabase-server";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = getSupabaseServer();
  if (!supabase) {
    return NextResponse.json(
      { configured: false, showPricing: false },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  const { data } = await supabase
    .from("site_settings")
    .select("value")
    .eq("key", "show_pricing")
    .maybeSingle();

  const showPricing = data?.value === true;
  return NextResponse.json(
    { configured: true, showPricing },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function PATCH(req: Request) {
  const supabase = getSupabaseServer();
  const body = await req.json();
  const showPricing = Boolean(body.showPricing);

  if (!supabase) {
    return NextResponse.json({ configured: false, showPricing });
  }

  const { error } = await supabase
    .from("site_settings")
    .upsert(
      {
        key: "show_pricing",
        value: showPricing,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "key" }
    );

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ configured: true, showPricing });
}
