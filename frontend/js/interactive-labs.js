/**
 * Interactive SVG + KaTeX Parameter Labs & "Spot the Board Trap" Cards
 */

import { getLang, renderMath, t } from "./api.js";

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function buildNewtonSVG(mass, force) {
  const acc = force / mass;
  const crateSize = 36 + Math.min(mass, 20) * 1.4;
  const crateX = 110;
  const groundY = 128;
  const crateY = groundY - crateSize;
  const forceLen = 28 + (force / 100) * 110;
  const accLen = Math.min(120, 18 + acc * 6);

  return `
    <svg viewBox="0 0 420 155" role="img" aria-label="Newton second law interactive crate simulation">
      <line x1="20" y1="${groundY}" x2="400" y2="${groundY}" stroke="currentColor" stroke-opacity="0.28" stroke-width="2" />
      <rect x="${crateX}" y="${crateY}" width="${crateSize}" height="${crateSize}" rx="6"
            fill="var(--bg-surface)" stroke="var(--ink-primary)" stroke-width="2" />
      <text x="${crateX + crateSize / 2}" y="${crateY + crateSize / 2 + 5}" text-anchor="middle"
            fill="var(--ink-primary)" font-size="12" font-family="var(--font-mono)">${mass} kg</text>

      <!-- Applied Force Vector -->
      <line x1="${crateX + crateSize + 4}" y1="${crateY + crateSize / 2}"
            x2="${crateX + crateSize + 4 + forceLen}" y2="${crateY + crateSize / 2}"
            stroke="var(--accent)" stroke-width="3.5" stroke-linecap="round" />
      <polygon points="${crateX + crateSize + 4 + forceLen},${crateY + crateSize / 2 - 6}
                       ${crateX + crateSize + 15 + forceLen},${crateY + crateSize / 2}
                       ${crateX + crateSize + 4 + forceLen},${crateY + crateSize / 2 + 6}"
               fill="var(--accent)" />
      <text x="${crateX + crateSize + 10}" y="${crateY + crateSize / 2 - 11}"
            fill="var(--accent)" font-size="12" font-weight="600" font-family="var(--font-mono)">F = ${force} N</text>

      <!-- Acceleration Vector -->
      <line x1="${crateX}" y1="26" x2="${crateX + accLen}" y2="26"
            stroke="var(--mastery)" stroke-width="3" stroke-dasharray="5 3" />
      <polygon points="${crateX + accLen},21 ${crateX + accLen + 9},26 ${crateX + accLen},31"
               fill="var(--mastery)" />
      <text x="${crateX}" y="16" fill="var(--mastery)" font-size="12" font-weight="600" font-family="var(--font-mono)">
        a = ${acc.toFixed(2)} m/s²
      </text>
    </svg>
  `;
}

function buildOhmSVG(voltage, resistance) {
  const current = voltage / resistance;
  const glowOpacity = Math.min(0.95, 0.15 + current / 8);
  const glowRadius = 14 + Math.min(20, current * 2.5);

  return `
    <svg viewBox="0 0 420 155" role="img" aria-label="Ohm law live circuit diagram">
      <!-- Circuit loop -->
      <rect x="65" y="28" width="290" height="98" rx="10" fill="none" stroke="var(--ink-primary)" stroke-width="2" stroke-opacity="0.7" />
      <!-- Battery box -->
      <rect x="40" y="54" width="52" height="44" rx="6" fill="var(--bg-surface)" stroke="var(--accent)" stroke-width="2" />
      <text x="66" y="80" text-anchor="middle" fill="var(--accent)" font-size="12" font-weight="700" font-family="var(--font-mono)">${voltage}V</text>

      <!-- Resistor box -->
      <rect x="175" y="14" width="74" height="28" rx="6" fill="var(--bg-surface)" stroke="var(--ink-primary)" stroke-width="2" />
      <text x="212" y="32" text-anchor="middle" fill="var(--ink-primary)" font-size="12" font-family="var(--font-mono)">${resistance} Ω</text>

      <!-- Bulb indicator -->
      <circle cx="355" cy="76" r="${glowRadius}" fill="var(--accent)" fill-opacity="${glowOpacity.toFixed(2)}" />
      <circle cx="355" cy="76" r="13" fill="var(--bg-canvas)" stroke="var(--accent)" stroke-width="2" />
      <text x="355" y="80" text-anchor="middle" fill="var(--ink-primary)" font-size="10" font-family="var(--font-mono)">I</text>

      <!-- Current readout -->
      <text x="212" y="146" text-anchor="middle" fill="var(--mastery)" font-size="13" font-weight="600" font-family="var(--font-mono)">
        Current I = ${current.toFixed(2)} A
      </text>
    </svg>
  `;
}

function buildLinearSVG(slope, intercept) {
  const ox = 210;
  const oy = 82;
  const scale = 15;
  const x1 = -8;
  const y1 = slope * x1 + intercept;
  const x2 = 8;
  const y2 = slope * x2 + intercept;

  const sx1 = ox + x1 * scale;
  const sy1 = oy - y1 * scale;
  const sx2 = ox + x2 * scale;
  const sy2 = oy - y2 * scale;
  const cy = oy - intercept * scale;

  return `
    <svg viewBox="0 0 420 164" role="img" aria-label="Linear equation coordinate plane">
      <line x1="30" y1="${oy}" x2="390" y2="${oy}" stroke="currentColor" stroke-opacity="0.25" stroke-width="1.5" />
      <line x1="${ox}" y1="12" x2="${ox}" y2="152" stroke="currentColor" stroke-opacity="0.25" stroke-width="1.5" />
      <line x1="${sx1}" y1="${sy1}" x2="${sx2}" y2="${sy2}" stroke="var(--accent)" stroke-width="3" />
      <circle cx="${ox}" cy="${cy}" r="5" fill="var(--mastery)" />
      <text x="${ox + 10}" y="${Math.max(20, Math.min(145, cy - 6))}" fill="var(--mastery)" font-size="11" font-family="var(--font-mono)">
        (0, ${intercept})
      </text>
      <text x="36" y="24" fill="var(--ink-muted)" font-size="11" font-family="var(--font-mono)">
        y = ${slope}x ${intercept >= 0 ? "+" : "−"} ${Math.abs(intercept)}
      </text>
    </svg>
  `;
}

function buildProjectileSVG(velocity, angleDeg) {
  const g = 9.8;
  const rad = (angleDeg * Math.PI) / 180;
  const range = (velocity * velocity * Math.sin(2 * rad)) / g;
  const maxH = (velocity * velocity * Math.sin(rad) * Math.sin(rad)) / (2 * g);

  const groundY = 136;
  const startX = 40;
  const pxScale = 2.0;
  const endX = Math.min(390, startX + range * pxScale);
  const peakX = (startX + endX) / 2;
  const peakY = Math.max(20, groundY - maxH * pxScale * 1.4);

  return `
    <svg viewBox="0 0 420 155" role="img" aria-label="Projectile motion trajectory">
      <line x1="25" y1="${groundY}" x2="400" y2="${groundY}" stroke="currentColor" stroke-opacity="0.3" stroke-width="2" />
      <path d="M ${startX} ${groundY} Q ${peakX} ${peakY - (groundY - peakY) * 0.4} ${endX} ${groundY}"
            fill="none" stroke="var(--accent)" stroke-width="3" />
      <circle cx="${startX}" cy="${groundY}" r="5" fill="var(--ink-primary)" />
      <circle cx="${endX}" cy="${groundY}" r="5" fill="var(--mastery)" />
      <text x="${peakX}" y="${Math.max(16, peakY - 4)}" text-anchor="middle" fill="var(--ink-muted)" font-size="11" font-family="var(--font-mono)">
        H = ${maxH.toFixed(1)} m
      </text>
      <text x="${(startX + endX) / 2}" y="151" text-anchor="middle" fill="var(--mastery)" font-size="12" font-weight="600" font-family="var(--font-mono)">
        R = ${range.toFixed(1)} m (θ = ${angleDeg}°)
      </text>
    </svg>
  `;
}

function computeLabState(labConfig, values) {
  switch (labConfig.lab_type) {
    case "newton_second_law": {
      const m = values.mass;
      const f = values.force;
      const a = f / m;
      return {
        svg: buildNewtonSVG(m, f),
        latex: `a = \\frac{${f}\\text{ N}}{${m}\\text{ kg}} = ${a.toFixed(2)}\\text{ m/s}^2`,
        outputText: `${a.toFixed(2)} ${labConfig.output_unit}`,
      };
    }
    case "ohms_law": {
      const v = values.voltage;
      const r = values.resistance;
      const i = v / r;
      return {
        svg: buildOhmSVG(v, r),
        latex: `I = \\frac{${v}\\text{ V}}{${r}\\,\\Omega} = ${i.toFixed(2)}\\text{ A}`,
        outputText: `${i.toFixed(2)} ${labConfig.output_unit}`,
      };
    }
    case "linear_equation": {
      const m = values.slope;
      const c = values.intercept;
      const yAt2 = m * 2 + c;
      const sign = c >= 0 ? "+" : "-";
      return {
        svg: buildLinearSVG(m, c),
        latex: `y = ${m}(2) ${sign} ${Math.abs(c)} = ${yAt2.toFixed(1)}`,
        outputText: `${yAt2.toFixed(1)}`,
      };
    }
    case "projectile_motion": {
      const v0 = values.velocity;
      const th = values.angle;
      const rad = (th * Math.PI) / 180;
      const r = (v0 * v0 * Math.sin(2 * rad)) / 9.8;
      return {
        svg: buildProjectileSVG(v0, th),
        latex: `R = \\frac{${v0}^2 \\sin(${2 * th}^\\circ)}{9.8} = ${r.toFixed(1)}\\text{ m}`,
        outputText: `${r.toFixed(1)} ${labConfig.output_unit}`,
      };
    }
    default:
      return { svg: "", latex: labConfig.formula_template, outputText: "" };
  }
}

export function renderInteractiveLab(container, labConfig, savedValues = {}) {
  const lang = getLang();
  const values = {};
  labConfig.sliders.forEach((s) => {
    values[s.key] = savedValues[s.key] !== undefined ? savedValues[s.key] : s.default_val;
  });

  container.innerHTML = `
    <div class="lab-sandbox">
      <div class="lab-svg-stage" data-lab-svg></div>
      <div class="lab-readout">
        <div data-lab-math></div>
        <span class="badge badge-mastery" data-lab-output></span>
      </div>
      <div class="lab-slider-group" data-lab-sliders></div>
      <p class="muted" style="font-size:0.86rem; margin:12px 0 0 0;">
        💡 ${escapeHtml(t(labConfig.insight_prompt, lang))}
      </p>
    </div>
  `;

  const svgStage = container.querySelector("[data-lab-svg]");
  const mathBox = container.querySelector("[data-lab-math]");
  const outputBadge = container.querySelector("[data-lab-output]");
  const slidersBox = container.querySelector("[data-lab-sliders]");

  function updateVisuals() {
    const state = computeLabState(labConfig, values);
    svgStage.innerHTML = state.svg;
    renderMath(mathBox, state.latex, false);
    outputBadge.textContent = `${t(labConfig.output_label, lang)}: ${state.outputText}`;
  }

  labConfig.sliders.forEach((s) => {
    const row = document.createElement("div");
    row.className = "slider-row";
    const valSpanId = `val_${s.key}_${Math.random().toString(36).slice(2, 6)}`;
    row.innerHTML = `
      <label>
        <span>${escapeHtml(t(s.label, lang))}</span>
        <span class="font-mono" id="${valSpanId}">${values[s.key]} ${escapeHtml(s.unit)}</span>
      </label>
      <input type="range" min="${s.min_val}" max="${s.max_val}" step="${s.step}" value="${values[s.key]}" />
    `;
    const input = row.querySelector("input");
    const valEl = row.querySelector(`#${valSpanId}`);
    input.addEventListener("input", (e) => {
      const nextVal = parseFloat(e.target.value);
      values[s.key] = nextVal;
      savedValues[s.key] = nextVal;
      valEl.textContent = `${nextVal} ${s.unit}`;
      updateVisuals();
    });
    slidersBox.appendChild(row);
  });

  updateVisuals();
}

export function renderTrapCards(container, trapCards, revealedSet = new Set()) {
  const lang = getLang();
  container.innerHTML = `<div class="trap-grid"></div>`;
  const grid = container.querySelector(".trap-grid");

  trapCards.forEach((card) => {
    const isRevealed = revealedSet.has(card.id);
    const el = document.createElement("div");
    el.className =
      "trap-card" +
      (isRevealed ? (card.is_trap ? " revealed-trap" : " revealed-clean") : "");

    const promptTap =
      lang === "bn" ? "ফাঁদ যাচাই করতে ট্যাপ করো →" : "Tap to inspect for board trap →";
    const statusLabel = card.is_trap
      ? lang === "bn"
        ? "⚠ বোর্ড ফাঁদ শনাক্ত!"
        : "⚠ BOARD TRAP CAUGHT!"
      : lang === "bn"
      ? "✓ নির্ভুল সমাধান"
      : "✓ CLEAN SOLUTION";

    el.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:6px;">
        <span class="badge">${card.mistake_type.toUpperCase()}</span>
        <span style="font-size:0.8rem; font-weight:600; color:${
          isRevealed
            ? card.is_trap
              ? "var(--danger)"
              : "var(--mastery)"
            : "var(--accent)"
        };">${isRevealed ? statusLabel : promptTap}</span>
      </div>
      <div style="font-weight:600; margin-bottom:6px;">${escapeHtml(t(card.student_work, lang))}</div>
      <div class="trap-math" style="margin:6px 0;"></div>
      ${
        isRevealed
          ? `<p style="margin:8px 0 0 0; font-size:0.9rem;">${escapeHtml(t(card.explanation, lang))}</p>`
          : ""
      }
    `;

    if (card.formula_latex) {
      renderMath(el.querySelector(".trap-math"), card.formula_latex, false);
    }

    el.addEventListener("click", () => {
      revealedSet.add(card.id);
      renderTrapCards(container, trapCards, revealedSet);
    });

    grid.appendChild(el);
  });
}
