/**
 * SSC সাধারণ গণিত — Student Course Player
 * 17-chapter syllabus, video player with Bangla VTT subtitles, progress tracking,
 * post-lesson quiz (soft <60% rewatch recommendation), and doubt submission.
 */

let courseData = null;
let allLessons = [];
let activeLessonId = "ssc-math-c03-l01";
let openChapterIds = new Set(["ssc-math-c03"]);
let quizSelections = {};
let quizSubmitted = false;

function escapeHtml(str) {
  return String(str || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function getActiveLesson() {
  return allLessons.find((l) => l.id === activeLessonId) || allLessons[0];
}

function getChapterById(chId) {
  return courseData?.chapters.find((c) => c.id === chId);
}

async function loadCourse() {
  const res = await fetch("/api/course");
  courseData = await res.json();
  allLessons = courseData.chapters.flatMap((ch) => ch.lessons);

  const requestedChapter = new URLSearchParams(window.location.search).get("chapter");
  if (requestedChapter) {
    const ch = courseData.chapters.find((c) => c.id === requestedChapter);
    if (ch && ch.lessons.length) {
      activeLessonId = ch.lessons[0].id;
      openChapterIds = new Set([ch.id]);
      renderAll();
      loadDoubts();
      return;
    }
  }

  // Pick first lesson with a video if available, else default to Ch 3 Lesson 1 demo
  const firstWithVideo = allLessons.find((l) => l.video_url && l.status === "published");
  if (firstWithVideo) {
    activeLessonId = firstWithVideo.id;
    openChapterIds.add(firstWithVideo.chapter_id);
  }
  renderAll();
  loadDoubts();
}

async function saveProgress(lessonId, watchedSec, completed = false, quizScore = null) {
  try {
    const res = await fetch("/api/course/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        user_id: 1,
        lesson_id: lessonId,
        watched_sec: Math.floor(watchedSec || 0),
        completed,
        quiz_score: quizScore,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      const lesson = allLessons.find((l) => l.id === lessonId);
      if (lesson) {
        lesson.progress = {
          watched_sec: data.watched_sec,
          completed: data.completed,
          quiz_score: data.quiz_score,
        };
      }
      return data;
    }
  } catch {
    // Ignore transient network errors
  }
  return null;
}

function renderPlayer() {
  const lesson = getActiveLesson();
  if (!lesson) return;
  const ch = getChapterById(lesson.chapter_id);
  const mount = document.getElementById("player-mount");

  const statusBadge =
    lesson.is_free_preview
      ? `<span class="badge badge-green">ফ্রি ডেমো</span>`
      : lesson.status === "published"
      ? `<span class="badge badge-green">প্রকাশিত</span>`
      : `<span class="badge">শীঘ্রই আসছে</span>`;

  mount.innerHTML = `
    <div class="video-stage">
      ${
        lesson.video_url
          ? `<video id="lesson-video" controls playsinline preload="metadata" src="${lesson.video_url}">
               ${
                 lesson.captions_url
                   ? `<track kind="subtitles" srclang="bn" label="বাংলা" src="${lesson.captions_url}" default />`
                   : ""
               }
             </video>`
          : `<div class="stage-empty">
               <div style="font-size:1.15rem; font-weight:700;">${escapeHtml(lesson.title)}</div>
               <div class="stage-empty-sub">এই পাঠের ভিডিও শীঘ্রই যুক্ত হবে।</div>
             </div>`
      }
    </div>
    <div class="card-pad">
      <div class="lesson-header-row">
        <span style="font-size:0.82rem; font-weight:600; color:var(--blue);">
          অধ্যায় ${ch ? ch.number : ""} · ${escapeHtml(ch ? ch.title : "")}
        </span>
        <div style="display:flex; align-items:center; gap:6px;">
          ${statusBadge}
          <span class="badge mono">${lesson.id}</span>
        </div>
      </div>
      <h2 style="font-size:1.35rem; margin-bottom:6px;">${escapeHtml(lesson.title)}</h2>
      <div style="font-size:0.82rem; color:var(--ink-caption);">
        কারিকুলাম ${lesson.curriculum_year} · আনুমানিক ${Math.max(1, Math.round(lesson.duration_sec / 60))} মিনিট
      </div>
    </div>
  `;

  const videoEl = document.getElementById("lesson-video");
  if (videoEl) {
    let lastSaved = 0;
    videoEl.addEventListener("timeupdate", () => {
      if (videoEl.currentTime - lastSaved >= 10) {
        lastSaved = videoEl.currentTime;
        saveProgress(lesson.id, videoEl.currentTime, false, null);
      }
    });
    videoEl.addEventListener("ended", () => {
      saveProgress(lesson.id, videoEl.duration || lesson.duration_sec, true, null);
      renderSyllabus();
    });
  }
}

function renderQuiz() {
  const lesson = getActiveLesson();
  const mount = document.getElementById("quiz-mount");
  const questions = lesson?.quiz || [];

  if (!questions.length) {
    mount.classList.add("hidden");
    mount.innerHTML = "";
    return;
  }

  mount.classList.remove("hidden");

  let correctCount = 0;
  const questionsHtml = questions
    .map((q, qIdx) => {
      const selected = quizSelections[qIdx];
      if (quizSubmitted && selected === q.correctIndex) correctCount += 1;

      const optsHtml = q.options
        .map((opt, oIdx) => {
          let cls = "quiz-opt";
          if (quizSubmitted) {
            if (oIdx === q.correctIndex) cls += " correct";
            else if (oIdx === selected) cls += " wrong";
          } else if (oIdx === selected) {
            cls += " selected";
          }
          return `<button type="button" class="${cls}" data-q="${qIdx}" data-o="${oIdx}">${escapeHtml(opt)}</button>`;
        })
        .join("");

      return `
        <div class="quiz-q">
          <div style="font-weight:600; color:var(--ink-title);">${qIdx + 1}. ${escapeHtml(q.prompt)}</div>
          <div class="quiz-options">${optsHtml}</div>
          ${
            quizSubmitted && q.explanation
              ? `<div style="margin-top:8px; font-size:0.85rem; color:var(--ink-caption);">ব্যাখ্যা: ${escapeHtml(q.explanation)}</div>`
              : ""
          }
        </div>
      `;
    })
    .join("");

  const scorePct = quizSubmitted ? Math.round((correctCount / questions.length) * 100) : null;
  const bannerHtml =
    quizSubmitted
      ? scorePct >= 60
        ? `<div class="quiz-banner pass">দারুণ! তোমার স্কোর ${scorePct}% — পরবর্তী পাঠে এগিয়ে যেতে পারো।</div>`
        : `<div class="quiz-banner rewatch">তোমার স্কোর ${scorePct}%। পরের পাঠে যাওয়ার আগে এই ভিডিওটি আরেকবার দেখার পরামর্শ রইলো (তবে তুমি চাইলে এখনই পরের পাঠে যেতে পারবে)।</div>`
      : "";

  mount.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
      <h3 style="margin:0; font-size:1rem;">পাঠ শেষে কুইজ</h3>
      <span class="badge">${questions.length}টি প্রশ্ন</span>
    </div>
    ${questionsHtml}
    <div style="margin-top:14px; display:flex; gap:10px; align-items:center;">
      ${
        quizSubmitted
          ? `<button type="button" class="btn btn-sm" id="quiz-retry">আবার চেষ্টা করো</button>`
          : `<button type="button" class="btn btn-primary btn-sm" id="quiz-submit">উত্তর যাচাই করো</button>`
      }
    </div>
    ${bannerHtml}
  `;

  mount.querySelectorAll(".quiz-opt").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (quizSubmitted) return;
      quizSelections[Number(btn.dataset.q)] = Number(btn.dataset.o);
      renderQuiz();
    });
  });

  const submitBtn = document.getElementById("quiz-submit");
  if (submitBtn) {
    submitBtn.addEventListener("click", async () => {
      if (Object.keys(quizSelections).length < questions.length) {
        alert("সবগুলো প্রশ্নের উত্তর নির্বাচন করো।");
        return;
      }
      quizSubmitted = true;
      let scoreHits = 0;
      questions.forEach((q, idx) => {
        if (quizSelections[idx] === q.correctIndex) scoreHits += 1;
      });
      const pct = Math.round((scoreHits / questions.length) * 100);
      await saveProgress(lesson.id, lesson.progress?.watched_sec || 0, pct >= 60, pct);
      renderQuiz();
      renderSyllabus();
    });
  }

  const retryBtn = document.getElementById("quiz-retry");
  if (retryBtn) {
    retryBtn.addEventListener("click", () => {
      quizSelections = {};
      quizSubmitted = false;
      renderQuiz();
    });
  }
}

function renderSyllabus() {
  const listEl = document.getElementById("chapter-list");
  if (!courseData || !listEl) return;

  listEl.innerHTML = courseData.chapters
    .map((ch) => {
      const isOpen = openChapterIds.has(ch.id);
      const lessonsHtml = ch.lessons
        .map((l) => {
          const isActive = l.id === activeLessonId;
          const badge = l.video_url
            ? `<span class="badge badge-green">▶</span>`
            : l.is_free_preview
            ? `<span class="badge badge-blue">ডেমো</span>`
            : "";
          return `
            <button type="button" class="lesson-row${isActive ? " active" : ""}" data-lesson="${l.id}">
              <span>${l.order}. ${escapeHtml(l.title)}</span>
              ${badge}
            </button>
          `;
        })
        .join("");

      return `
        <div class="chapter-group${isOpen ? " open" : ""}" data-ch="${ch.id}">
          <button type="button" class="chapter-toggle" data-toggle="${ch.id}">
            <span class="chapter-title">অধ্যায় ${ch.number}: ${escapeHtml(ch.title)}</span>
            <span style="font-size:0.78rem; color:var(--ink-caption);">${isOpen ? "−" : "+"}</span>
          </button>
          <div class="chapter-lessons">${lessonsHtml}</div>
        </div>
      `;
    })
    .join("");

  listEl.querySelectorAll("[data-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.toggle;
      if (openChapterIds.has(id)) openChapterIds.delete(id);
      else openChapterIds.add(id);
      renderSyllabus();
    });
  });

  listEl.querySelectorAll("[data-lesson]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeLessonId = btn.dataset.lesson;
      quizSelections = {};
      quizSubmitted = false;
      renderAll();
      loadDoubts();
    });
  });
}

async function loadDoubts() {
  const listEl = document.getElementById("doubt-list");
  if (!listEl) return;
  try {
    const res = await fetch(`/api/course/doubts?lesson_id=${encodeURIComponent(activeLessonId)}`);
    const items = await res.json();
    if (!items.length) {
      listEl.innerHTML = "";
      return;
    }
    listEl.innerHTML = items
      .map(
        (d) => `
        <div class="doubt-item">
          <div style="font-weight:600; color:var(--ink-title);">${escapeHtml(d.text)}</div>
          ${
            d.image_url
              ? `<img src="${d.image_url}" alt="Question attachment" style="max-width:220px; border-radius:8px; margin-top:8px; display:block;" />`
              : ""
          }
          ${
            d.answer
              ? `<div style="margin-top:8px; padding-top:8px; border-top:1px solid var(--border); color:var(--green);"><strong>উত্তর:</strong> ${escapeHtml(d.answer)}</div>`
              : `<div style="margin-top:6px; font-size:0.8rem; color:var(--ink-caption);">উত্তরের অপেক্ষায় (২৪ ঘণ্টার মধ্যে)</div>`
          }
        </div>
      `
      )
      .join("");
  } catch {
    listEl.innerHTML = "";
  }
}

function bindDoubtForm() {
  const form = document.getElementById("doubt-form");
  const textEl = document.getElementById("doubt-text");
  const imgEl = document.getElementById("doubt-image");
  const btn = document.getElementById("doubt-submit");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!textEl.value.trim()) return;
    btn.disabled = true;
    try {
      const fd = new FormData();
      fd.append("lesson_id", activeLessonId);
      fd.append("text", textEl.value.trim());
      if (imgEl.files?.[0]) fd.append("image", imgEl.files[0]);

      const res = await fetch("/api/course/doubts", { method: "POST", body: fd });
      if (res.ok) {
        textEl.value = "";
        imgEl.value = "";
        await loadDoubts();
      }
    } finally {
      btn.disabled = false;
    }
  });
}

function renderAll() {
  renderPlayer();
  renderQuiz();
  renderSyllabus();
}

bindDoubtForm();
loadCourse();
