/**
 * 8-Slide Presentation State Machine
 * Supports segmented progress bar, swipe + keyboard navigation, progressive unfold,
 * live interactive labs, Trap Shield cards, instant বাংলা ↔ EN flip, and diagnostic submission.
 */

import { getLang, renderMath, submitReflection, t } from "./api.js";
import { renderInteractiveLab, renderTrapCards } from "./interactive-labs.js";

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

export class SlideDeckEngine {
  constructor(mountEl, moduleData, options = {}) {
    this.mountEl = mountEl;
    this.moduleData = moduleData;
    this.previewCount = options.previewCount || null;
    this.allSlides = moduleData.slides_payload.slides;
    this.slides = this.previewCount
      ? this.allSlides.slice(0, this.previewCount)
      : this.allSlides;

    this.currentIndex = 0;
    this.startedAt = Date.now();
    this.labState = {};
    this.revealedSteps = new Set();
    this.revealedTraps = new Set();
    this.checkpointAnswers = {};
    this.submitting = false;

    this._bindGlobalEvents();
    this.render();
  }

  _bindGlobalEvents() {
    this._onLangChange = () => this.render();
    window.addEventListener("nctb:langchange", this._onLangChange);

    if (!this.previewCount) {
      this._onKeyDown = (e) => {
        if (e.target && ["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) return;
        if (e.key === "ArrowRight") this.next();
        if (e.key === "ArrowLeft") this.prev();
      };
      window.addEventListener("keydown", this._onKeyDown);
    }

    // Touch swipe support
    let touchStartX = 0;
    this.mountEl.addEventListener(
      "touchstart",
      (e) => {
        if (e.target && e.target.tagName === "INPUT") return;
        touchStartX = e.changedTouches[0].screenX;
      },
      { passive: true }
    );
    this.mountEl.addEventListener(
      "touchend",
      (e) => {
        if (e.target && e.target.tagName === "INPUT") return;
        const dx = e.changedTouches[0].screenX - touchStartX;
        if (Math.abs(dx) > 55) {
          if (dx < 0) this.next();
          else this.prev();
        }
      },
      { passive: true }
    );
  }

  goTo(idx) {
    if (idx < 0 || idx >= this.slides.length) return;
    this.currentIndex = idx;
    this.render();
  }

  next() {
    if (this.currentIndex < this.slides.length - 1) {
      this.currentIndex += 1;
      this.render();
    }
  }

  prev() {
    if (this.currentIndex > 0) {
      this.currentIndex -= 1;
      this.render();
    }
  }

  async _handleFinishCheckpoint(slide) {
    if (this.submitting) return;
    const questions = slide.checkpoint_questions || [];
    const answers = questions.map((q) => ({
      question_id: q.id,
      error_category: q.error_category,
      selected_index:
        this.checkpointAnswers[q.id] !== undefined ? this.checkpointAnswers[q.id] : -1,
      correct_index: q.correct_index,
    }));

    const unanswered = answers.some((a) => a.selected_index === -1);
    if (unanswered) {
      const lang = getLang();
      alert(
        lang === "bn"
          ? "ডায়াগনস্টিক রিপোর্ট পেতে সব প্রশ্নের উত্তর নির্বাচন করো।"
          : "Please answer all diagnostic questions before submitting."
      );
      return;
    }

    this.submitting = true;
    this.render();

    try {
      const elapsedSec = Math.max(15, Math.round((Date.now() - this.startedAt) / 1000));
      const result = await submitReflection({
        student_id: 1,
        module_slug: this.moduleData.slug,
        time_spent_seconds: elapsedSec,
        answers,
      });
      sessionStorage.setItem("nctb_last_reflect", JSON.stringify(result));
      window.location.href = `/reflect.html?slug=${encodeURIComponent(this.moduleData.slug)}`;
    } catch (err) {
      this.submitting = false;
      this.render();
      alert(`Could not submit diagnostic: ${err.message}`);
    }
  }

  render() {
    const lang = getLang();
    const slide = this.slides[this.currentIndex];
    const total = this.slides.length;
    const isLast = this.currentIndex === total - 1;
    const segmentsClass = total === 3 ? "story-progress segments-3" : "story-progress";

    const segmentsHtml = this.slides
      .map((_, i) => {
        const cls =
          i < this.currentIndex ? "done" : i === this.currentIndex ? "active" : "";
        return `<div class="story-segment ${cls}" data-seg="${i}" title="Slide ${i + 1}"></div>`;
      })
      .join("");

    const prevLabel = lang === "bn" ? "← পূর্ববর্তী" : "← Previous";
    const nextLabel = lang === "bn" ? "পরবর্তী স্লাইড →" : "Next Slide →";
    const finishLabel = this.submitting
      ? lang === "bn"
        ? "বিশ্লেষণ হচ্ছে..."
        : "Analyzing..."
      : lang === "bn"
      ? "ডায়াগনস্টিক রিপোর্ট দেখো →"
      : "View Diagnostic Report →";
    const openFullDeckLabel =
      lang === "bn" ? "সম্পূর্ণ ৮-স্লাইড ডেক চালু করো →" : "Launch Full 8-Slide Deck →";

    this.mountEl.innerHTML = `
      <div class="${segmentsClass}" role="tablist" aria-label="Slide progress">
        ${segmentsHtml}
      </div>

      <article class="card-paper" style="margin-top:8px;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
          <span class="kicker" style="margin-bottom:0;">${escapeHtml(t(slide.kicker, lang))}</span>
          <span class="badge">${this.currentIndex + 1} / ${total}</span>
        </div>

        <h2 style="font-size:clamp(1.35rem, 2.8vw, 1.85rem); margin:10px 0 10px 0;">
          ${escapeHtml(t(slide.title, lang))}
        </h2>

        <p style="margin-bottom:14px;">${escapeHtml(t(slide.body, lang))}</p>

        <div data-slide-formula></div>
        <div data-slide-interactive></div>
        <div data-slide-takeaway></div>
      </article>

      <div style="display:flex; justify-content:space-between; align-items:center; gap:12px; margin-top:16px;">
        <button class="btn btn-ghost" data-prev ${this.currentIndex === 0 ? "disabled" : ""}>
          ${prevLabel}
        </button>

        ${
          this.previewCount && isLast
            ? `<a class="btn btn-primary" href="/slide-player.html?slug=${encodeURIComponent(
                this.moduleData.slug
              )}">${openFullDeckLabel}</a>`
            : !this.previewCount && isLast && slide.checkpoint_questions
            ? `<button class="btn btn-mastery" data-finish ${
                this.submitting ? "disabled" : ""
              }>${finishLabel}</button>`
            : `<button class="btn btn-primary" data-next ${isLast ? "disabled" : ""}>
                ${nextLabel}
              </button>`
        }
      </div>
    `;

    // Segment navigation
    this.mountEl.querySelectorAll("[data-seg]").forEach((seg) => {
      seg.addEventListener("click", () => this.goTo(Number(seg.dataset.seg)));
    });

    const prevBtn = this.mountEl.querySelector("[data-prev]");
    const nextBtn = this.mountEl.querySelector("[data-next]");
    const finishBtn = this.mountEl.querySelector("[data-finish]");

    if (prevBtn) prevBtn.addEventListener("click", () => this.prev());
    if (nextBtn) nextBtn.addEventListener("click", () => this.next());
    if (finishBtn) finishBtn.addEventListener("click", () => this._handleFinishCheckpoint(slide));

    // Render KaTeX formula if present
    if (slide.formula_latex) {
      const fContainer = this.mountEl.querySelector("[data-slide-formula]");
      fContainer.innerHTML = `<div class="formula-box" data-katex-main></div>`;
      renderMath(fContainer.querySelector("[data-katex-main]"), slide.formula_latex, true);
    }

    // Render slide-type interactive content
    const interactiveEl = this.mountEl.querySelector("[data-slide-interactive]");

    if (slide.reveal_steps && slide.reveal_steps.length > 0) {
      this._renderRevealSteps(interactiveEl, slide);
    } else if (slide.lab_config) {
      if (!this.labState[slide.index]) this.labState[slide.index] = {};
      renderInteractiveLab(interactiveEl, slide.lab_config, this.labState[slide.index]);
    } else if (slide.trap_cards && slide.trap_cards.length > 0) {
      renderTrapCards(interactiveEl, slide.trap_cards, this.revealedTraps);
    } else if (slide.checkpoint_questions && slide.checkpoint_questions.length > 0) {
      this._renderCheckpoint(interactiveEl, slide.checkpoint_questions);
    }

    // Render key takeaway callout
    if (slide.key_takeaway) {
      const tk = this.mountEl.querySelector("[data-slide-takeaway]");
      tk.innerHTML = `
        <div class="card" style="margin-top:16px; padding:14px 16px; border-left:3px solid var(--accent);">
          <strong style="font-size:0.84rem; color:var(--accent); text-transform:uppercase; font-family:var(--font-mono);">
            ${lang === "bn" ? "মূল সারসংক্ষেপ" : "Key Exam Takeaway"}
          </strong>
          <p style="margin:4px 0 0 0; font-size:0.94rem;">${escapeHtml(
            t(slide.key_takeaway, lang)
          )}</p>
        </div>
      `;
    }
  }

  _renderRevealSteps(container, slide) {
    const lang = getLang();
    const list = document.createElement("div");
    list.className = "reveal-list";

    slide.reveal_steps.forEach((step, idx) => {
      const key = `${slide.index}_${idx}`;
      const isOpen = this.revealedSteps.has(key);
      const item = document.createElement("div");
      item.className = `reveal-item${isOpen ? " open" : ""}`;

      item.innerHTML = `
        <button type="button" class="reveal-trigger" aria-expanded="${isOpen}">
          <span>${idx + 1}. ${escapeHtml(t(step.label, lang))}</span>
          <span style="display:inline-flex; align-items:center; gap:8px;">
            ${step.marks_badge ? `<span class="badge badge-accent">${escapeHtml(step.marks_badge)}</span>` : ""}
            <span class="muted">${isOpen ? "−" : "+"}</span>
          </span>
        </button>
        <div class="reveal-body">
          <p style="margin-bottom:${step.formula_latex ? "10px" : "0"};">${escapeHtml(
        t(step.content, lang)
      )}</p>
          ${step.formula_latex ? `<div class="formula-box" style="margin:6px 0 0 0;" data-step-math></div>` : ""}
        </div>
      `;

      if (step.formula_latex) {
        renderMath(item.querySelector("[data-step-math]"), step.formula_latex, true);
      }

      item.querySelector(".reveal-trigger").addEventListener("click", () => {
        if (this.revealedSteps.has(key)) this.revealedSteps.delete(key);
        else this.revealedSteps.add(key);
        this.render();
      });

      list.appendChild(item);
    });

    container.appendChild(list);
  }

  _renderCheckpoint(container, questions) {
    const lang = getLang();
    const wrap = document.createElement("div");
    wrap.style.display = "flex";
    wrap.style.flexDirection = "column";
    wrap.style.gap = "16px";
    wrap.style.marginTop = "14px";

    questions.forEach((q, qIdx) => {
      const card = document.createElement("div");
      card.className = "card";
      card.style.padding = "16px";

      const selected = this.checkpointAnswers[q.id];
      card.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
          <span class="kicker" style="margin-bottom:0;">Q${qIdx + 1}</span>
          <span class="badge">${q.error_category.toUpperCase()} CHECK</span>
        </div>
        <div style="font-weight:600; margin-bottom:8px;">${escapeHtml(t(q.prompt, lang))}</div>
        ${q.formula_latex ? `<div class="formula-box" style="margin:8px 0; padding:10px;" data-q-math></div>` : ""}
        <div class="mcq-list"></div>
      `;

      if (q.formula_latex) {
        renderMath(card.querySelector("[data-q-math]"), q.formula_latex, false);
      }

      const mcqList = card.querySelector(".mcq-list");
      q.options.forEach((opt, oIdx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `mcq-option${selected === oIdx ? " selected" : ""}`;
        btn.textContent = `${String.fromCharCode(65 + oIdx)}. ${t(opt, lang)}`;
        btn.addEventListener("click", () => {
          this.checkpointAnswers[q.id] = oIdx;
          this.render();
        });
        mcqList.appendChild(btn);
      });

      wrap.appendChild(card);
    });

    container.appendChild(wrap);
  }
}
