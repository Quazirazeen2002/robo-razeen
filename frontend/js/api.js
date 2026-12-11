/**
 * NCTB Slide-First Interactive Academy — API Client, Offline Cache & Bilingual/Theme Manager
 */

const CACHE_PREFIX = "nctb_cache_v1_";
const LANG_KEY = "nctb_lang";
const THEME_KEY = "nctb_theme";

export function getLang() {
  return localStorage.getItem(LANG_KEY) || "bn";
}

export function setLang(nextLang) {
  const safe = nextLang === "en" ? "en" : "bn";
  localStorage.setItem(LANG_KEY, safe);
  document.documentElement.lang = safe === "bn" ? "bn" : "en";
  applyStaticTranslations(safe);
  updateLangToggleButtons(safe);
  window.dispatchEvent(new CustomEvent("nctb:langchange", { detail: { lang: safe } }));
}

export function toggleLang() {
  setLang(getLang() === "bn" ? "en" : "bn");
}

export function t(bilingualObj, lang = getLang()) {
  if (!bilingualObj) return "";
  if (typeof bilingualObj === "string") return bilingualObj;
  return bilingualObj[lang] || bilingualObj.en || bilingualObj.bn || "";
}

export function applyStaticTranslations(lang = getLang()) {
  document.querySelectorAll("[data-en][data-bn]").forEach((el) => {
    const text = lang === "bn" ? el.getAttribute("data-bn") : el.getAttribute("data-en");
    if (text !== null) {
      el.textContent = text;
    }
  });
}

function updateLangToggleButtons(lang) {
  document.querySelectorAll("[data-lang-toggle]").forEach((btn) => {
    btn.innerHTML =
      lang === "bn"
        ? `<span class="lang-active">বাংলা</span> <span class="muted">↔</span> <span>EN</span>`
        : `<span>বাংলা</span> <span class="muted">↔</span> <span class="lang-active">EN</span>`;
  });
}

export function getTheme() {
  return localStorage.getItem(THEME_KEY) || "light";
}

export function setTheme(nextTheme) {
  const safe = nextTheme === "dark" ? "dark" : "light";
  localStorage.setItem(THEME_KEY, safe);
  document.documentElement.setAttribute("data-theme", safe);
  document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
    btn.textContent = safe === "dark" ? "☀ Paper" : "☾ Dark";
  });
}

export function toggleTheme() {
  setTheme(getTheme() === "dark" ? "light" : "dark");
}

export function initGlobalChrome() {
  setTheme(getTheme());
  setLang(getLang());

  document.querySelectorAll("[data-lang-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => toggleLang());
  });

  document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => toggleTheme());
  });

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Service worker registration is progressive; ignore if unsupported.
    });
  }
}

/**
 * Strictly render KaTeX with trust: false as mandated by security constraints.
 */
export function renderMath(element, latex, displayMode = true) {
  if (!element || !latex) return;
  if (window.katex && typeof window.katex.render === "function") {
    try {
      window.katex.render(latex, element, {
        displayMode,
        trust: false,
        throwOnError: false,
        strict: "ignore",
      });
      return;
    } catch {
      // Fallback to plain text below
    }
  }
  element.textContent = latex;
}

function writeCache(key, data) {
  try {
    localStorage.setItem(CACHE_PREFIX + key, JSON.stringify({ ts: Date.now(), data }));
  } catch {
    // Ignore quota exceeded
  }
}

function readCache(key) {
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + key);
    if (!raw) return null;
    return JSON.parse(raw).data;
  } catch {
    return null;
  }
}

export async function fetchModules(filters = {}) {
  const params = new URLSearchParams();
  if (filters.grade) params.set("grade", String(filters.grade));
  if (filters.subject) params.set("subject", filters.subject);
  if (filters.freeOnly) params.set("free_only", "true");

  const qs = params.toString();
  const cacheKey = `modules_${qs || "all"}`;
  const url = `/api/modules${qs ? `?${qs}` : ""}`;

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    writeCache(cacheKey, data);
    return { data, fromCache: false };
  } catch (err) {
    const cached = readCache(cacheKey);
    if (cached) return { data: cached, fromCache: true };
    throw err;
  }
}

export async function fetchModuleBySlug(slug) {
  const cacheKey = `deck_${slug}`;
  try {
    const res = await fetch(`/api/modules/${encodeURIComponent(slug)}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    writeCache(cacheKey, data);
    return { data, fromCache: false };
  } catch (err) {
    const cached = readCache(cacheKey);
    if (cached) return { data: cached, fromCache: true };
    throw err;
  }
}

export async function submitReflection(payload) {
  const res = await fetch("/api/reflect", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Reflection failed (${res.status})`);
  return res.json();
}

export async function fetchParentSummary(studentId = 1) {
  const cacheKey = `parent_${studentId}`;
  try {
    const res = await fetch(`/api/parent/summary/${studentId}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    writeCache(cacheKey, data);
    return { data, fromCache: false };
  } catch (err) {
    const cached = readCache(cacheKey);
    if (cached) return { data: cached, fromCache: true };
    throw err;
  }
}

export async function initPayment(payload) {
  const res = await fetch("/api/payments/init", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Payment init failed (${res.status})`);
  return res.json();
}

export async function confirmSandboxIPN(payload) {
  const res = await fetch("/api/payments/ipn", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`IPN verification failed (${res.status})`);
  return res.json();
}
