import { NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabase-server";
import {
  getPlanDurationMs,
  getPlanLabel,
  type SubscriptionPlanType,
} from "@/lib/student-auth";

export async function GET() {
  const supabase = getSupabaseServer();
  if (!supabase) {
    return NextResponse.json({ configured: false, students: [] }, { status: 200 });
  }

  // Auto-expire any active students whose expires_at has passed
  const nowIso = new Date().toISOString();
  await supabase
    .from("students")
    .update({ status: "expired" })
    .eq("status", "active")
    .lte("expires_at", nowIso);

  const { data, error } = await supabase
    .from("students")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ configured: true, error: error.message }, { status: 500 });
  }

  const students = (data || []).map((row) => ({
    id: row.id,
    name: row.name,
    phone: row.phone,
    studentClass: row.student_class,
    password: row.password,
    planType: row.plan_type as SubscriptionPlanType,
    plan: row.plan_label,
    status: row.status,
    createdAt: new Date(row.created_at).toLocaleDateString("bn-BD"),
    startedAtIso: row.started_at,
    expiresAtIso: row.expires_at,
  }));

  return NextResponse.json({ configured: true, students });
}

export async function POST(req: Request) {
  const supabase = getSupabaseServer();
  if (!supabase) {
    return NextResponse.json({ configured: false }, { status: 200 });
  }

  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const phone = String(body.phone || "").trim();
    const studentClass = String(body.studentClass || "দশম শ্রেণি").trim();
    const planType: SubscriptionPlanType =
      body.planType === "yearly" ? "yearly" : "monthly";
    const status = body.status === "active" ? "active" : "pending";
    const generatedPass = `RR${Math.floor(1000 + Math.random() * 9000)}`;
    const password = String(body.password || "").trim() || generatedPass;

    if (!name || !phone) {
      return NextResponse.json({ error: "নাম ও মোবাইল নম্বর আবশ্যক।" }, { status: 400 });
    }

    const now = Date.now();
    const startedAt = status === "active" ? new Date(now).toISOString() : null;
    const expiresAt =
      status === "active"
        ? new Date(now + getPlanDurationMs(planType)).toISOString()
        : null;

    const record = {
      id: body.id || `STU-${now.toString().slice(-6)}`,
      name,
      phone,
      student_class: studentClass,
      password,
      plan_type: planType,
      plan_label: getPlanLabel(planType),
      status,
      started_at: startedAt,
      expires_at: expiresAt,
    };

    const { data, error } = await supabase
      .from("students")
      .upsert(record, { onConflict: "phone" })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      configured: true,
      student: {
        id: data.id,
        name: data.name,
        phone: data.phone,
        studentClass: data.student_class,
        password: data.password,
        planType: data.plan_type,
        plan: data.plan_label,
        status: data.status,
        createdAt: new Date(data.created_at).toLocaleDateString("bn-BD"),
        startedAtIso: data.started_at,
        expiresAtIso: data.expires_at,
      },
    });
  } catch {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }
}
