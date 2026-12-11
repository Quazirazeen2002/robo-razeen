/**
 * Educa — Class 9 & 10 (SSC) Minimalist Demo Course Engine
 * 5 curated SSC demo lessons + discreet creator video upload + student feedback form.
 */

const SSC_DEMO_LESSONS = [
  {
    id: "ssc-demo-1",
    subject_bn: "সাধারণ গণিত",
    subject_en: "General Math",
    title_bn: "ত্রিকোণমিতিক অনুপাত ও দূরত্ব-উচ্চতা",
    title_en: "Trigonometric Ratios & Heights",
    desc_bn:
      "সমকোণী ত্রিভুজের বাহু ও কোণের সম্পর্ক এবং বোর্ড পরীক্ষার দূরত্ব-উচ্চতা অঙ্কের সহজ সমাধান।",
    desc_en:
      "Clear breakdown of right-triangle ratios and elevation/depression board problems.",
  },
  {
    id: "ssc-demo-2",
    subject_bn: "পদার্থবিজ্ঞান",
    subject_en: "Physics",
    title_bn: "বল, ভরবেগ ও নিউটনের গতিসূত্র",
    title_en: "Force, Momentum & Newton's Laws",
    desc_bn:
      "F = ma, ভরবেগের সংরক্ষণশীলতা এবং ঘর্ষণ বলের সৃজনশীল প্রশ্নের মূল ধারণা।",
    desc_en:
      "Core intuition behind F = ma, conservation of momentum, and friction in board CQs.",
  },
  {
    id: "ssc-demo-3",
    subject_bn: "রসায়ন",
    subject_en: "Chemistry",
    title_bn: "মোলের ধারণা ও রাসায়নিক গণনা",
    title_en: "Mole Concept & Stoichiometry",
    desc_bn:
      "মোল, অ্যাভোগাড্রো সংখ্যা, শতকরা সংযুতি এবং লিমিটিং বিক্রিয়ক নির্ণয়ের সহজ নিয়ম।",
    desc_en:
      "Step-by-step mastery of moles, Avogadro's number, and limiting reactants.",
  },
  {
    id: "ssc-demo-4",
    subject_bn: "উচ্চতর গণিত",
    subject_en: "Higher Math",
    title_bn: "স্থানাঙ্ক জ্যামিতি ও সরলরেখার ঢাল",
    title_en: "Coordinate Geometry & Slope",
    desc_bn:
      "দুটি বিন্দুর দূরত্ব, ত্রিভুজের ক্ষেত্রফল এবং সরলরেখার সমীকরণ বোঝার স্পষ্ট কৌশল।",
    desc_en:
      "Visual approach to distance formulas, collinearity, and straight-line equations.",
  },
  {
    id: "ssc-demo-5",
    subject_bn: "পদার্থবিজ্ঞান",
    subject_en: "Physics",
    title_bn: "চল তড়িৎ ও বর্তনী বিশ্লেষণ",
    title_en: "Current Electricity & Circuits",
    desc_bn:
      "ওহমের সূত্র, শ্রেণি ও সমান্তরাল তুল্য রোধ এবং বর্তনীর তড়িৎ প্রবাহ নির্ণয়।",
    desc_en:
      "Ohm's law, series vs. parallel equivalent resistance, and circuit current analysis.",
  },
];

let lang = localStorage.getItem("educa_lang") || "bn";
let activeLessonId = SSC_DEMO_LESSONS[0].id;
let uploadedMap = {};
let isUploading = false;
let selectedRating = 5;

function setLang(next) {
  lang = next === "en" ? "en" : "bn";
  localStorage.setItem("educa_lang", lang);
  document.documentElement.lang = lang;

  document.querySelectorAll("[data-bn][data-en]").forEach((el) => {
    el.textContent = lang === "bn" ? el.dataset.bn : el.dataset.en;
  });

  const langBtn = document.getElementById("lang-btn");
  if (langBtn) {
    langBtn.textContent = lang === "bn" ? "বাংলা ↔ EN" : "EN ↔ বাংলা";
  }

  const reqInput = document.getElementById("topic-request-input");
  if (reqInput) {
    reqInput.placeholder =
      lang === "bn"
        ? "যেমন: পদার্থবিজ্ঞান অধ্যায় ৪, ত্রিকোণমিতি..."
        : "e.g. Physics Ch. 4, Trigonometry, Organic Chemistry...";
  }

  renderAll();
}

async function fetchVideos() {
  try {
    const res = await fetch("/api/videos");
    if (res.ok) {
      uploadedMap = await res.json();
    }
  } catch {
    // Keep existing map
  }
}

async function handleVideoFile(file) {
  if (!file || isUploading) return;
  isUploading = true;
  renderStage();

  try {
    const formData = new FormData();
    formData.append("topic_id", activeLessonId);
    formData.append("file", file);

    const res = await fetch("/api/videos/upload", {
      method: "POST",
      body: formData,
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.detail || `Upload failed (${res.status})`);
    }
    const entry = await res.json();
    uploadedMap[activeLessonId] = entry;
  } catch (err) {
    alert(err.message);
  } finally {
    isUploading = false;
    renderAll();
  }
}

async function handleRemoveVideo() {
  if (!uploadedMap[activeLessonId]) return;
  try {
    const res = await fetch(`/api/videos/${encodeURIComponent(activeLessonId)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      delete uploadedMap[activeLessonId];
      renderAll();
    }
  } catch (err) {
    alert(err.message);
  }
}

function renderStage() {
  const idx = SSC_DEMO_LESSONS.findIndex((t) => t.id === activeLessonId);
  const lesson = SSC_DEMO_LESSONS[idx] || SSC_DEMO_LESSONS[0];
  const video = uploadedMap[lesson.id];
  const mount = document.getElementById("stage-mount");
  if (!mount) return;

  const subject = lang === "bn" ? lesson.subject_bn : lesson.subject_en;
  const title = lang === "bn" ? lesson.title_bn : lesson.title_en;
  const desc = lang === "bn" ? lesson.desc_bn : lesson.desc_en;

  mount.innerHTML = `
    <div class="video-box">
      ${
        video
          ? `<video controls playsinline preload="metadata" src="${video.url}?t=${Date.now()}"></video>`
          : `<div class="video-placeholder" id="dropzone">
              <div class="video-placeholder-title">
                ${
                  isUploading
                    ? lang === "bn"
                      ? "আপলোড হচ্ছে..."
                      : "Uploading..."
                    : lang === "bn"
                    ? "ডেমো ক্লাস শীঘ্রই যুক্ত হচ্ছে"
                    : "Demo lesson coming soon"
                }
              </div>
              <div class="video-placeholder-sub">${subject} · ${title}</div>
              <button type="button" class="upload-pill-dark" id="stage-upload-btn" ${
                isUploading ? "disabled" : ""
              }>
                ${lang === "bn" ? "+ ভিডিও আপলোড" : "+ Upload video"}
              </button>
            </div>`
      }
    </div>

    <div class="player-info">
      <div class="player-info-top">
        <span class="lesson-eyebrow">${subject}</span>
        <div class="creator-actions">
          <button type="button" class="subtle-action" id="action-upload-btn" ${
            isUploading ? "disabled" : ""
          }>
            ${
              video
                ? lang === "bn"
                  ? "পরিবর্তন"
                  : "Replace"
                : lang === "bn"
                ? "আপলোড"
                : "Upload"
            }
          </button>
          ${
            video
              ? `<button type="button" class="subtle-action" id="action-remove-btn">
                  ${lang === "bn" ? "মুছুন" : "Remove"}
                </button>`
              : ""
          }
        </div>
      </div>

      <h3 class="player-title">${title}</h3>
      <p class="player-desc">${desc}</p>
    </div>
  `;

  const fileInput = document.getElementById("video-file-input");

  const triggerPicker = () => {
    if (!isUploading && fileInput) {
      fileInput.value = "";
      fileInput.click();
    }
  };

  const stageUploadBtn = document.getElementById("stage-upload-btn");
  if (stageUploadBtn) stageUploadBtn.addEventListener("click", triggerPicker);

  const dz = document.getElementById("dropzone");
  if (dz) {
    dz.addEventListener("dragover", (e) => e.preventDefault());
    dz.addEventListener("drop", (e) => {
      e.preventDefault();
      const dropped = e.dataTransfer?.files?.[0];
      if (dropped) handleVideoFile(dropped);
    });
  }

  const actionUpload = document.getElementById("action-upload-btn");
  if (actionUpload) actionUpload.addEventListener("click", triggerPicker);

  const removeBtn = document.getElementById("action-remove-btn");
  if (removeBtn) removeBtn.addEventListener("click", handleRemoveVideo);
}

function renderPlaylist() {
  const listEl = document.getElementById("topic-playlist");
  if (!listEl) return;

  listEl.innerHTML = SSC_DEMO_LESSONS.map((t, idx) => {
    const isActive = t.id === activeLessonId;
    const hasVideo = Boolean(uploadedMap[t.id]);
    const numStr = String(idx + 1).padStart(2, "0");
    return `
      <button type="button" class="topic-row${isActive ? " active" : ""}" data-topic="${t.id}">
        <span class="topic-left">
          <span class="topic-idx">${numStr}</span>
          <span>
            <div class="topic-name">${lang === "bn" ? t.title_bn : t.title_en}</div>
            <div class="topic-subject">${lang === "bn" ? t.subject_bn : t.subject_en}</div>
          </span>
        </span>
        ${hasVideo ? `<span class="ready-dot" title="Video ready"></span>` : ""}
      </button>
    `;
  }).join("");

  listEl.querySelectorAll("[data-topic]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeLessonId = btn.dataset.topic;
      renderAll();
    });
  });
}

function renderAll() {
  renderStage();
  renderPlaylist();
}

function bindFeedbackForm() {
  const stars = document.querySelectorAll("#rating-stars .star-btn");
  stars.forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedRating = Number(btn.dataset.rate);
      stars.forEach((s) => {
        s.classList.toggle("active", Number(s.dataset.rate) <= selectedRating);
      });
    });
  });

  const form = document.getElementById("feedback-form");
  const input = document.getElementById("topic-request-input");
  const statusEl = document.getElementById("feedback-status");
  const submitBtn = document.getElementById("feedback-submit-btn");

  if (!form) return;
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const val = input.value.trim();
    if (val.length < 2) return;

    submitBtn.disabled = true;
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rating: selectedRating,
          topic_request: val,
          lesson_id: activeLessonId,
        }),
      });
      if (!res.ok) throw new Error("Could not submit feedback");
      input.value = "";
      statusEl.textContent =
        lang === "bn"
          ? "ধন্যবাদ! তোমার মতামত ও টপিক রিকোয়েস্ট সংরক্ষিত হয়েছে।"
          : "Thank you! Your review and topic request have been saved.";
    } catch {
      statusEl.textContent =
        lang === "bn" ? "আবার চেষ্টা করো।" : "Please try again.";
    } finally {
      submitBtn.disabled = false;
    }
  });
}

async function boot() {
  const langBtn = document.getElementById("lang-btn");
  if (langBtn) {
    langBtn.addEventListener("click", () => setLang(lang === "bn" ? "en" : "bn"));
  }

  const fileInput = document.getElementById("video-file-input");
  if (fileInput) {
    fileInput.addEventListener("change", (e) => {
      const f = e.target.files?.[0];
      if (f) handleVideoFile(f);
    });
  }

  bindFeedbackForm();
  await fetchVideos();
  setLang(lang);
}

boot();
