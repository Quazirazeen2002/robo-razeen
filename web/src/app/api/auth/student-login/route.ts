import { NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabase-server";
import {
  getPlanDurationMs,
  getPlanLabel,
  type SubscriptionPlanType,
} from "@/lib/student-auth";

export async function POST(req: Request) {
  const supabase = getSupabaseServer();
  if (!supabase) {
    return NextResponse.json({ configured: false }, { status: 200 });
  }

  try {
    const { identifier, password } = await req.json();
    const idClean = String(identifier || "").trim();
    const passClean = String(password || "").trim();

    if (!idClean || !passClean) {
      return NextResponse.json(
        { ok: false, error: "আইডি ও পাসওয়ার্ড দিন।" },
        { status: 400 }
      );
    }

    const { data: student, error } = await supabase
      .from("students")
      .select("*")
      .or(`phone.eq.${idClean},id.eq.${idClean.toUpperCase()}`)
      .maybeSingle();

    if (error || !student) {
      return NextResponse.json({ configured: true, ok: false, notFound: true });
    }

    if (student.password !== passClean) {
      return NextResponse.json({
        configured: true,
        ok: false,
        error: "পাসওয়ার্ড সঠিক নয়।",
      });
    }

    // Auto-expire check in Postgres
    const now = Date.now();
    if (
      student.status === "active" &&
      student.expires_at &&
      new Date(student.expires_at).getTime() <= now
    ) {
      await supabase
        .from("students")
        .update({ status: "expired" })
        .eq("id", student.id);
      return NextResponse.json({
        configured: true,
        ok: false,
        error:
          "আপনার সাবস্ক্রিপশনের মেয়াদ শেষ হয়ে গেছে। নবায়ন করতে WhatsApp (01797725697)-এ যোগাযোগ করুন।",
      });
    }

    if (student.status === "expired") {
      return NextResponse.json({
        configured: true,
        ok: false,
        error:
          "আপনার সাবস্ক্রিপশনের মেয়াদ শেষ হয়ে গেছে। নবায়ন করতে WhatsApp (01797725697)-এ যোগাযোগ করুন।",
      });
    }

    if (student.status !== "active") {
      return NextResponse.json({
        configured: true,
        ok: false,
        error:
          "আপনার অ্যাক্সেস এখনো চালু করা হয়নি। অনুগ্রহ করে WhatsApp (01797725697)-এ যোগাযোগ করুন।",
      });
    }

    const planType: SubscriptionPlanType =
      student.plan_type === "yearly" ? "yearly" : "monthly";
    const startedAtIso = student.started_at || new Date(now).toISOString();
    const expiresAtIso =
      student.expires_at ||
      new Date(now + getPlanDurationMs(planType)).toISOString();

    return NextResponse.json({
      configured: true,
      ok: true,
      session: {
        id: student.id,
        username: student.phone,
        name: student.name,
        studentClass: student.student_class,
        phone: student.phone,
        planType,
        plan: student.plan_label || getPlanLabel(planType),
        streakDays: 1,
        startedAtIso,
        expiresAtIso,
      },
    });
  } catch {
    return NextResponse.json({ ok: false, error: "সার্ভার ত্রুটি।" }, { status: 500 });
  }
}
