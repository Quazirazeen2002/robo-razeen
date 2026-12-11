export type SubscriptionPlanType = "monthly" | "yearly";

export interface StudentEnrollmentRecord {
  id: string;
  name: string;
  phone: string;
  studentClass: string;
  password?: string;
  planType: SubscriptionPlanType;
  plan: string;
  status: "pending" | "active" | "expired";
  createdAt: string;
  startedAtIso?: string | null;
  expiresAtIso?: string | null;
}

export interface StudentSession {
  id: string;
  username: string;
  name: string;
  studentClass: string;
  phone: string;
  planType: SubscriptionPlanType;
  plan: string;
  streakDays: number;
  startedAtIso: string;
  expiresAtIso: string;
}

export interface RemainingTime {
  expired: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalMs: number;
  percentLeft: number;
}

export const MONTHLY_DURATION_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
export const YEARLY_DURATION_MS = 365 * 24 * 60 * 60 * 1000; // 365 days

const STORAGE_KEY = "rr_student_session";
const REGISTRY_KEY = "rr_students_registry";

export function getPlanDurationMs(planType: SubscriptionPlanType): number {
  return planType === "yearly" ? YEARLY_DURATION_MS : MONTHLY_DURATION_MS;
}

export function getPlanLabel(planType: SubscriptionPlanType): string {
  return planType === "yearly"
    ? "বার্ষিক প্যাক (৳২,৪৯৯ / ১ বছর)"
    : "মাসিক প্যাক (৳৩৫০ / ১ মাস)";
}

export function generateStudentPassword(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `RR${num}`;
}

export function computeRemainingTime(
  startedAtIso?: string | null,
  expiresAtIso?: string | null,
  nowMs: number = Date.now()
): RemainingTime {
  if (!expiresAtIso) {
    return {
      expired: true,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalMs: 0,
      percentLeft: 0,
    };
  }

  const endMs = new Date(expiresAtIso).getTime();
  const startMs = startedAtIso ? new Date(startedAtIso).getTime() : endMs - MONTHLY_DURATION_MS;
  const totalMs = Math.max(0, endMs - nowMs);

  if (totalMs <= 0) {
    return {
      expired: true,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalMs: 0,
      percentLeft: 0,
    };
  }

  const totalSpan = Math.max(1, endMs - startMs);
  const percentLeft = Math.max(0, Math.min(100, Math.round((totalMs / totalSpan) * 100)));

  const days = Math.floor(totalMs / (24 * 60 * 60 * 1000));
  const hours = Math.floor((totalMs % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
  const minutes = Math.floor((totalMs % (60 * 60 * 1000)) / (60 * 1000));
  const seconds = Math.floor((totalMs % (60 * 1000)) / 1000);

  return { expired: false, days, hours, minutes, seconds, totalMs, percentLeft };
}

export function sweepExpiredStudents(): StudentEnrollmentRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw: StudentEnrollmentRecord[] = JSON.parse(
      localStorage.getItem(REGISTRY_KEY) || "[]"
    );
    if (!Array.isArray(raw)) return [];
    const now = Date.now();
    let changed = false;
    const updated = raw.map((s) => {
      if (s.status === "active" && s.expiresAtIso) {
        if (new Date(s.expiresAtIso).getTime() <= now) {
          changed = true;
          return { ...s, status: "expired" as const };
        }
      }
      return s;
    });
    if (changed) {
      localStorage.setItem(REGISTRY_KEY, JSON.stringify(updated));
    }
    return updated;
  } catch {
    return [];
  }
}

export function getStudentSession(): StudentSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw) as StudentSession;

    if (!session.expiresAtIso || new Date(session.expiresAtIso).getTime() <= Date.now()) {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem("educa_pro_unlocked");
      return null;
    }

    return session;
  } catch {
    return null;
  }
}

export function saveStudentSession(session: StudentSession): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  localStorage.setItem("educa_pro_unlocked", "true");
}

/**
 * Real production Student Login verified directly against Supabase Postgres.
 */
export async function loginStudentAsync(
  identifier: string,
  password: string
): Promise<{ ok: true; session: StudentSession } | { ok: false; error: string }> {
  try {
    const res = await fetch("/api/auth/student-login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier, password }),
    });
    const data = await res.json();
    if (res.ok && data.ok && data.session) {
      saveStudentSession(data.session);
      return { ok: true, session: data.session };
    }
    if (data.error) {
      return { ok: false, error: data.error };
    }
    return {
      ok: false,
      error:
        "এই মোবাইল নম্বর বা স্টুডেন্ট আইডি পাওয়া যায়নি। ভর্তি হতে WhatsApp (01797725697)-এ যোগাযোগ করুন।",
    };
  } catch {
    return {
      ok: false,
      error: "নেটওয়ার্ক সমস্যা হয়েছে। অনুগ্রহ করে একটু পর আবার চেষ্টা করুন।",
    };
  }
}

export function logoutStudent(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem("educa_pro_unlocked");
}
