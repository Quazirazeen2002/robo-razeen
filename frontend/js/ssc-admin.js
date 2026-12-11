/**
 * SSC সাধারণ গণিত — Admin Batch Upload, Schedule Approval & Doubt Management
 */

let courseData = null;
let phaseFilter = "all";

function escapeHtml(str) {
  return String(str || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

async function loadCourse() {
  const res = await fetch("/api/course");
  courseData = await res.json();
  renderTable();
}

async function uploadBatch(fileList) {
  if (!fileList || !fileList.length) return;
  const report = document.getElementById("batch-report");
  report.innerHTML = `<div class="badge badge-blue">আপলোড ও যাচাই চলছে (${fileList.length}টি ফাইল)...</div>`;

  const fd = new FormData();
  for (const f of fileList) {
    fd.append("files", f);
  }

  try {
    const res = await fetch("/api/course/admin/batch-upload", {
      method: "POST",
      body: fd,
    });
    const data = await res.json();

    const okHtml = (data.accepted || [])
      .map(
        (a) =>
          `<div style="color:var(--green); font-size:0.86rem;">✓ <span class="mono">${escapeHtml(a.filename)}</span> → <span class="mono">${a.lesson_id}</span> (${a.kind})</div>`
      )
      .join("");

    const errHtml = (data.rejected || [])
      .map(
        (r) =>
          `<div style="color:var(--coral-hover); font-size:0.86rem;">✕ <span class="mono">${escapeHtml(r.filename)}</span> — ${escapeHtml(r.reason)}</div>`
      )
      .join("");

    report.innerHTML = `
      <div class="card card-pad" style="display:flex; flex-direction:column; gap:6px;">
        <strong>আপলোড রিপোর্ট: ${data.accepted.length}টি গৃহীত, ${data.rejected.length}টি বাতিল</strong>
        ${okHtml}
        ${errHtml}
      </div>
    `;
    await loadCourse();
  } catch (err) {
    report.innerHTML = `<div style="color:var(--coral-hover);">আপলোড ব্যর্থ: ${escapeHtml(err.message)}</div>`;
  }
}

async function patchLesson(lessonId, body) {
  const res = await fetch(`/api/course/admin/lessons/${encodeURIComponent(lessonId)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (res.ok) {
    await loadCourse();
  }
}

function renderTable() {
  if (!courseData) return;
  const tbody = document.getElementById("admin-lessons-tbody");
  const stats = document.getElementById("admin-stats");

  const flat = [];
  courseData.chapters.forEach((ch) => {
    ch.lessons.forEach((l) => flat.push({ ch, l }));
  });

  const publishedCount = flat.filter((x) => x.l.status === "published").length;
  const draftCount = flat.filter((x) => x.l.status === "draft").length;
  const videoCount = flat.filter((x) => Boolean(x.l.video_url)).length;
  stats.textContent = `মোট ${flat.length}টি পাঠ · ভিডিও যুক্ত: ${videoCount} · ড্রাফট: ${draftCount} · প্রকাশিত: ${publishedCount}`;

  const filtered =
    phaseFilter === "all"
      ? flat
      : flat.filter((x) => String(x.ch.phase) === String(phaseFilter));

  tbody.innerHTML = filtered
    .map(({ ch, l }) => {
      const statusCls =
        l.status === "published"
          ? "badge-green"
          : l.status === "draft"
          ? "badge-amber"
          : l.status === "scheduled"
          ? "badge-blue"
          : "";

      const filesFlags = [
        l.video_url ? `<span class="badge badge-green">MP4</span>` : "",
        l.captions_url ? `<span class="badge badge-blue">VTT</span>` : "",
        l.quiz && l.quiz.length ? `<span class="badge">কুইজ (${l.quiz.length})</span>` : "",
      ]
        .filter(Boolean)
        .join(" ");

      const dateShort = l.publish_at ? l.publish_at.slice(0, 10) : "—";

      return `
        <tr>
          <td class="mono" style="font-size:0.78rem; white-space:nowrap;">${l.id}</td>
          <td>
            <div style="font-weight:600; color:var(--ink-title);">${escapeHtml(l.title)}</div>
            <div style="font-size:0.78rem; color:var(--ink-caption);">অধ্যায় ${ch.number}: ${escapeHtml(ch.title)} · ধাপ ${ch.phase}</div>
          </td>
          <td>${filesFlags || `<span style="color:var(--ink-caption);">—</span>`}</td>
          <td><span class="badge ${statusCls}">${l.status}</span></td>
          <td class="mono" style="font-size:0.78rem; white-space:nowrap;">${dateShort}</td>
          <td style="white-space:nowrap;">
            <button type="button" class="btn btn-sm btn-primary" data-pub="${l.id}">প্রকাশ</button>
            <button type="button" class="btn btn-sm" data-sched="${l.id}">শিডিউল</button>
          </td>
        </tr>
      `;
    })
    .join("");

  tbody.querySelectorAll("[data-pub]").forEach((btn) => {
    btn.addEventListener("click", () => patchLesson(btn.dataset.pub, { status: "published" }));
  });
  tbody.querySelectorAll("[data-sched]").forEach((btn) => {
    btn.addEventListener("click", () => patchLesson(btn.dataset.sched, { status: "scheduled" }));
  });
}

async function loadDoubts() {
  const mount = document.getElementById("admin-doubts-mount");
  const res = await fetch("/api/course/doubts");
  const items = await res.json();

  if (!items.length) {
    mount.innerHTML = `<div style="color:var(--ink-caption); font-size:0.9rem;">এখনো কোনো প্রশ্ন জমা পড়েনি।</div>`;
    return;
  }

  mount.innerHTML = items
    .map(
      (d) => `
      <div class="doubt-item">
        <div style="display:flex; justify-content:space-between; gap:8px; margin-bottom:6px;">
          <span class="mono badge">${d.lesson_id}</span>
          <span class="badge ${d.status === "answered" ? "badge-green" : "badge-coral"}">${d.status}</span>
        </div>
        <div style="font-weight:600; color:var(--ink-title); margin-bottom:8px;">${escapeHtml(d.text)}</div>
        ${
          d.answer
            ? `<div style="color:var(--green);"><strong>উত্তর:</strong> ${escapeHtml(d.answer)}</div>`
            : `<div style="display:flex; gap:8px;">
                 <input type="text" class="text-input" id="ans-${d.id}" placeholder="উত্তর লিখুন..." />
                 <button type="button" class="btn btn-sm btn-primary" data-ans="${d.id}">উত্তর দিন</button>
               </div>`
        }
      </div>
    `
    )
    .join("");

  mount.querySelectorAll("[data-ans]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.ans;
      const input = document.getElementById(`ans-${id}`);
      if (!input || !input.value.trim()) return;
      const r = await fetch(`/api/course/admin/doubts/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answer: input.value.trim() }),
      });
      if (r.ok) loadDoubts();
    });
  });
}

function bindEvents() {
  const dz = document.getElementById("batch-dropzone");
  const input = document.getElementById("batch-file-input");

  dz.addEventListener("click", () => {
    input.value = "";
    input.click();
  });
  input.addEventListener("change", (e) => uploadBatch(e.target.files));

  dz.addEventListener("dragover", (e) => {
    e.preventDefault();
    dz.classList.add("dragover");
  });
  dz.addEventListener("dragleave", () => dz.classList.remove("dragover"));
  dz.addEventListener("drop", (e) => {
    e.preventDefault();
    dz.classList.remove("dragover");
    uploadBatch(e.dataTransfer?.files);
  });

  document.querySelectorAll("#phase-filters .chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      phaseFilter = btn.dataset.phase;
      document.querySelectorAll("#phase-filters .chip").forEach((c) => c.classList.remove("active"));
      btn.classList.add("active");
      renderTable();
    });
  });
}

bindEvents();
loadCourse();
loadDoubts();
