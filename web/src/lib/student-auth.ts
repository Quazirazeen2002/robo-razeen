import type { StudentEnrollmentRecord } from "@/components/UpgradeModal";

export interface StudentSession {
  id: string;
  username: string;
  name: string;
  studentClass: string;
  phone: string;
  plan: string;
  streakDays: number;
}

export const DEMO_STUDENT_CREDENTIALS = {
  username: "student",
  password: "math2026",
};

const DEMO_STUDENT_SESSION: StudentSession = {
  id: "STU-DEMO01",
  username: "student",
  name: "আরিফুর রহমান (ডেমো)",
  studentClass: "দশম শ্রেণি",
  phone: "01711223344",
  plan: "১ বছর সম্পূর্ণ অ্যাক্সেস (৳১,৮০০)",
  streakDays: 7,
};

const STORAGE_KEY = "rr_student_session";

export function getStudentSession(): StudentSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as StudentSession;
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

  // 1. Built-in Demo Student Account
  if (
    (idClean === DEMO_STUDENT_CREDENTIALS.username || idClean === "01711223344") &&
    passClean === DEMO_STUDENT_CREDENTIALS.password
  ) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEMO_STUDENT_SESSION));
    localStorage.setItem("educa_pro_unlocked", "true");
    return { ok: true, session: DEMO_STUDENT_SESSION };
  }

  // 2. Check Admin-Approved Active Students (Phone + default password "math2026")
  try {
    const registry: StudentEnrollmentRecord[] = JSON.parse(
      localStorage.getItem("rr_students_registry") || "[]"
    );
    const match = registry.find(
      (s) =>
        s.status === "active" &&
        (s.phone.trim().toLowerCase() === idClean || s.id.toLowerCase() === idClean)
    );
    if (match && passClean === "math2026") {
      const session: StudentSession = {
        id: match.id,
        username: match.phone,
        name: match.name,
        studentClass: match.studentClass,
        phone: match.phone,
        plan: match.plan,
        streakDays: 1,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
      localStorage.setItem("educa_pro_unlocked", "true");
      return { ok: true, session };
    }
  } catch {
    // ignore
  }

  return {
    ok: false,
    error: "আইডি বা পাসওয়ার্ড সঠিক নয়। ডেমো দেখতে ইউজারনেম 'student' এবং পাসওয়ার্ড 'math2026' ব্যবহার করুন।",
  };
}

export function logoutStudent(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem("educa_pro_unlocked");
}
