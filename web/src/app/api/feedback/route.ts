import { NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabase-server";

export const dynamic = "force-dynamic";

export interface FeedbackEntry {
  id: string;
  name: string;
  student_class: string;
  rating: number;
  favorite_part: string;
  message: string;
  source: string;
  created_at: string;
}

export async function GET() {
  const supabase = getSupabaseServer();
  if (!supabase) {
    return NextResponse.json({ configured: false, items: [] });
  }

  const { data, error } = await supabase
    .from("feedback")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);

  if (error) {
    return NextResponse.json({ error: error.message, items: [] }, { status: 500 });
  }

  return NextResponse.json(
    { configured: true, items: (data || []) as FeedbackEntry[] },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(req: Request) {
  const body = await req.json();
  const name = String(body.name || "").trim();
  const student_class = String(body.student_class || "নবম-দশম শ্রেণি").trim();
  const rating = Math.min(5, Math.max(1, Number(body.rating) || 5));
  const favorite_part = String(body.favorite_part || "").trim();
  const message = String(body.message || "").trim();
  const source = String(body.source || "landing_form").trim();

  if (!name || !message) {
    return NextResponse.json(
      { error: "নাম এবং মতামত উভয়ই পূরণ করুন।" },
      { status: 400 }
    );
  }

  const supabase = getSupabaseServer();
  if (!supabase) {
    return NextResponse.json({
      configured: false,
      item: {
        id: `local-${Date.now()}`,
        name,
        student_class,
        rating,
        favorite_part,
        message,
        source,
        created_at: new Date().toISOString(),
      },
    });
  }

  const { data, error } = await supabase
    .from("feedback")
    .insert({
      name,
      student_class,
      rating,
      favorite_part,
      message,
      source,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ configured: true, item: data as FeedbackEntry });
}

export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing feedback id" }, { status: 400 });
  }

  const supabase = getSupabaseServer();
  if (!supabase) {
    return NextResponse.json({ configured: false, deleted: true });
  }

  const { error } = await supabase.from("feedback").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ configured: true, deleted: true });
}
