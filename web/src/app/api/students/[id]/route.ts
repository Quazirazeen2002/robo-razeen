import { NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabase-server";
import {
  getPlanDurationMs,
  getPlanLabel,
  type SubscriptionPlanType,
} from "@/lib/student-auth";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const supabase = getSupabaseServer();
  if (!supabase) {
    return NextResponse.json({ configured: false }, { status: 200 });
  }

  const { id } = await context.params;
  const body = await req.json();
  const nextStatus = body.status === "active" ? "active" : "pending";
  const planType: SubscriptionPlanType =
    body.planType === "yearly" ? "yearly" : "monthly";

  const now = Date.now();
  const patchPayload =
    nextStatus === "active"
      ? {
          status: "active",
          plan_type: planType,
          plan_label: getPlanLabel(planType),
          started_at: new Date(now).toISOString(),
          expires_at: new Date(now + getPlanDurationMs(planType)).toISOString(),
        }
      : {
          status: "pending",
        };

  const { data, error } = await supabase
    .from("students")
    .update(patchPayload)
    .eq("id", id)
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
      planType: data.plan_type,
      plan: data.plan_label,
      status: data.status,
      createdAt: new Date(data.created_at).toLocaleDateString("bn-BD"),
      startedAtIso: data.started_at,
      expiresAtIso: data.expires_at,
    },
  });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const supabase = getSupabaseServer();
  if (!supabase) {
    return NextResponse.json({ configured: false }, { status: 200 });
  }

  const { id } = await context.params;
  const { error } = await supabase.from("students").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ configured: true, deleted: true });
}
