export type SubscriptionPlanType = "monthly" | "yearly";

export interface StudentEnrollmentRecord {
  id: string;
  name: string;
  phone: string;
  studentClass: string;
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

export const DEMO_STUDENT_CREDENTIALS = {
  username: "student",
  password: "math2026",
};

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

/**
 * Automatically sweeps the admin student registry and marks any active student
 * whose `expiresAtIso` has passed as `expired` (auto-off).
 */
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

/**
 * Returns the active student session, or automatically revokes access if the
 * subscription countdown has expired.
 */
export function getStudentSession(): StudentSession | null {
  if (typeof window === "undefined") return null;
  sweepExpiredStudents();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw) as StudentSession;

    // Auto-expire check
    if (!session.expiresAtIso || new Date(session.expiresAtIso).getTime() <= Date.now()) {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem("educa_pro_unlocked");
      return null;
    }

    // If student exists in admin registry and admin turned access OFF or expired, revoke immediately
    const registry = sweepExpiredStudents();
    const regMatch = registry.find((s) => s.id === session.id || s.phone === session.phone);
    if (regMatch && regMatch.status !== "active") {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem("educa_pro_unlocked");
      return null;
    }

    return session;
  } catch {
    return null;
  }
}

export function loginStudent(
  identifier: string,
  password: string
): { ok: true; session: StudentSession } | { ok: false; error: string } {
  const idClean = identifier.trim().toLowerCase();
  const passClean = password.trim();

  // 1. Built-in Demo Student Account (starts a live 30-day Monthly countdown on login)
  if (
    (idClean === DEMO_STUDENT_CREDENTIALS.username || idClean === "01711223344") &&
    passClean === DEMO_STUDENT_CREDENTIALS.password
  ) {
    const now = Date.now();
    const demoSession: StudentSession = {
      id: "STU-DEMO01",
      username: "student",
      name: "আরিফুর রহমান (ডেমো)",
      studentClass: "দশম শ্রেণি",
      phone: "01711223344",
      planType: "monthly",
      plan: getPlanLabel("monthly"),
      streakDays: 7,
      startedAtIso: new Date(now).toISOString(),
      expiresAtIso: new Date(now + MONTHLY_DURATION_MS).toISOString(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(demoSession));
    localStorage.setItem("educa_pro_unlocked", "true");
    return { ok: true, session: demoSession };
  }

  // 2. Check Admin-Approved Active Students (with live expiry check!)
  const registry = sweepExpiredStudents();
  const match = registry.find(
    (s) => s.phone.trim().toLowerCase() === idClean || s.id.toLowerCase() === idClean
  );

  if (match) {
    if (match.status === "expired") {
      return {
        ok: false,
        error: "আপনার সাবস্ক্রিপশনের মেয়াদ শেষ হয়ে গেছে। পুনরায় চালু করতে WhatsApp (01797725697)-এ যোগাযোগ করুন।",
      };
    }
    if (match.status !== "active") {
      return {
        ok: false,
        error: "আপনার অ্যাক্সেস এখনো চালু করা হয়নি। অনুগ্রহ করে WhatsApp (01797725697)-এ যোগাযোগ করুন।",
      };
    }
    if (passClean === "math2026") {
      const planType: SubscriptionPlanType = match.planType || "monthly";
      const now = Date.now();
      const startedAtIso = match.startedAtIso || new Date(now).toISOString();
      const expiresAtIso =
        match.expiresAtIso || new Date(now + getPlanDurationMs(planType)).toISOString();

      const session: StudentSession = {
        id: match.id,
        username: match.phone,
        name: match.name,
        studentClass: match.studentClass,
        phone: match.phone,
        planType,
        plan: match.plan || getPlanLabel(planType),
        streakDays: 1,
        startedAtIso,
        expiresAtIso,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
      localStorage.setItem("educa_pro_unlocked", "true");
      return { ok: true, session };
    }
  }

  return {
    ok: false,
    error: "আইডি বা পাসওয়ার্ড সঠিক নয়। ডেমো দেখতে ইউজারনেম 'student' এবং পাসওয়ার্ড 'math2026' ব্যবহার করুন।",
  };
}

export function saveStudentSession(session: StudentSession): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  localStorage.setItem("educa_pro_unlocked", "true");
}

export async function loginStudentAsync(
  identifier: string,
  password: string
): Promise<{ ok: true; session: StudentSession } | { ok: false; error: string }> {
  // 1. Try Supabase-backed API first (works across all devices in production!)
  try {
    const res = await fetch("/api/auth/student-login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier, password }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.configured) {
        if (data.ok && data.session) {
          saveStudentSession(data.session);
          return { ok: true, session: data.session };
        }
        if (data.error) {
          return { ok: false, error: data.error };
        }
      }
    }
  } catch {
    // Fall back to local demo / localStorage check below
  }

  // 2. Fallback to built-in Demo account or localStorage registry
  return loginStudent(identifier, password);
}

export function logoutStudent(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem("educa_pro_unlocked");
}
