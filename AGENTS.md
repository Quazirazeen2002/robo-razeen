# AGENTS.md — NCTB Slide-First Interactive Academy

## Product Mission
Mobile-first, zero-video interactive edtech platform for Bangladeshi students (**Class 5–12**, NCTB curriculum, Bangla & English versions). Every module is an interactive **8-slide deck** built around the **"4-Step Exam Weapon"** (`1. Decode & SI Convert → 2. Lock the Law → 3. Execute & Mark Rubric → 4. Trap Shield`).

## Strict Technical Constraints
1. **Frontend:** Semantic HTML5, Vanilla CSS3 (custom properties in `css/tokens.css` & `css/components.css`), modular ES6+ JavaScript (`js/api.js`, `js/interactive-labs.js`, `js/slide-engine.js`). **No React, Next.js, Vue, or build bundlers.**
2. **Math & Diagrams:** Render math with `KaTeX` (`trust: false` always enforced) and interactive simulations with inline `SVG`.
3. **Offline First:** Maintain `frontend/sw.js` and `localStorage` deck caching in `js/api.js`.
4. **Backend:** Python **FastAPI** (async), **SQLModel**, **Pydantic v2** strict 8-slide JSON validation, **PostgreSQL** (`JSONB` for slide payloads) with **SQLite** fallback for local development.
5. **Payments:** Server-side **SSLCommerz / aamarPay** flow (`POST /api/payments/init`, `POST /api/payments/ipn`) supporting bKash, Nagad, and Rocket (৳199/month, ৳999/year).

## Design System (Anthropic Editorial Aesthetic)
- Light Canvas: `#FAF9F5` | Card Surface: `#F0EEE6` | Ink: `#141413` | Muted: `#5E5D59` | Border: `1px solid #E5E2D9`
- Dark Study Canvas: `#191919` | Card Surface: `#262624` | Ink: `#F4F3EE` | Muted: `#A3A19B` | Border: `1px solid #363532`
- Accent: `#D97757` (Terracotta Coral) | Mastery: `#1F7A5C` | Error: `#C94A4A`
- Fonts: `"Newsreader", "Noto Serif Bengali", Georgia, serif` (headings), `"Plus Jakarta Sans", "Noto Sans Bengali", system-ui, sans-serif` (body, `line-height: 1.75`), `"JetBrains Mono", monospace` (equations/code).
- Every screen must support instant 1-tap `বাংলা ↔ EN` switching and Dark Study Mode.

## Local Development
```bash
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
Open `http://localhost:8000` in a browser.
