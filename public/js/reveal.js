/* ==========================================================================
   Empowering Khagrachari Youth — Interactive Reveal Engine
   ========================================================================== */

(function () {
  const esc = (s) =>
    String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  /* ------------------------------------------------------------------------
     1. Topographic Hill-Tract Canvas (Khagrachari Contours in IEEE Gold/Blue)
     ------------------------------------------------------------------------ */
  const canvas = document.getElementById("topoCanvas");
  if (canvas && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const ctx = canvas.getContext("2d");
    let w = 0;
    let h = 0;
    let t = 0;
    let mouseX = 0.5;
    let mouseY = 0.5;

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", (e) => {
      mouseX = e.clientX / Math.max(1, window.innerWidth);
      mouseY = e.clientY / Math.max(1, window.innerHeight);
    });
    resize();

    function draw() {
      ctx.clearRect(0, 0, w, h);
      const lines = 11;
      for (let i = 0; i < lines; i++) {
        const ratio = i / (lines - 1);
        const baseY = h * (0.34 + ratio * 0.62);
        ctx.beginPath();
        for (let x = 0; x <= w; x += 28) {
          const wave1 = Math.sin(x * 0.0032 + t * 0.45 + i * 0.6) * (24 + i * 3);
          const wave2 = Math.cos(x * 0.0068 - t * 0.25 + mouseX * 2.2) * 14;
          const y = baseY + wave1 + wave2 + (mouseY - 0.5) * (18 * ratio);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle =
          i % 3 === 0
            ? "rgba(255, 163, 0, 0.16)"
            : i % 3 === 1
            ? "rgba(56, 189, 248, 0.15)"
            : "rgba(16, 185, 129, 0.13)";
        ctx.lineWidth = i % 3 === 0 ? 1.4 : 1;
        ctx.stroke();
      }
      t += 0.014;
      requestAnimationFrame(draw);
    }
    draw();
  }

  /* ------------------------------------------------------------------------
     2. Floating Nav & Scroll Progress
     ------------------------------------------------------------------------ */
  const progressBar = document.getElementById("scrollProgress");
  const navPill = document.getElementById("navPill");
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");

  window.addEventListener("scroll", () => {
    const scrollTop = window.scrollY;
    const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (progressBar) progressBar.style.width = `${Math.min(100, (scrollTop / docH) * 100)}%`;
    if (navPill) navPill.classList.toggle("scrolled", scrollTop > 40);
  });

  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(open));
    });
    navLinks.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => navLinks.classList.remove("open"))
    );
  }

  /* ------------------------------------------------------------------------
     3. Interactive 3D-Tilt Hero Showcase Frame
     ------------------------------------------------------------------------ */
  const stageFrame = document.querySelector("#revealStage .stage-frame");
  if (stageFrame) {
    stageFrame.addEventListener("mousemove", (e) => {
      const rect = stageFrame.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      stageFrame.style.transform = `perspective(1000px) rotateY(${px * 8}deg) rotateX(${-py * 6}deg)`;
    });
    stageFrame.addEventListener("mouseleave", () => {
      stageFrame.style.transform = "perspective(1000px) rotateY(0deg) rotateX(0deg)";
    });
  }

  /* ------------------------------------------------------------------------
     4. Cursor Spotlight & Lab Walkthrough Video Control
     ------------------------------------------------------------------------ */
  document.querySelectorAll("[data-spotlight]").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      card.style.setProperty("--my", `${e.clientY - rect.top}px`);
    });
  });

  const labVideo = document.getElementById("labTourVideo");
  const labVideoToggle = document.getElementById("labVideoToggle");
  if (labVideo && labVideoToggle) {
    labVideoToggle.addEventListener("click", () => {
      if (labVideo.paused) {
        labVideo.play();
        labVideoToggle.textContent = "Pause";
      } else {
        labVideo.pause();
        labVideoToggle.textContent = "Play";
      }
    });
  }

  /* ------------------------------------------------------------------------
     5. Scroll Reveal & Animated Metric Counters
     ------------------------------------------------------------------------ */
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("visible");
        entry.target.querySelectorAll("[data-count]").forEach((el) => {
          if (el.dataset.counted) return;
          el.dataset.counted = "1";
          const target = Number(el.dataset.count);
          const suffix = el.dataset.suffix || "";
          const start = performance.now();
          const duration = 950;
          function tick(now) {
            const p = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - p, 3);
            const val = Math.round(target * eased);
            el.textContent = `${val.toLocaleString()}${suffix}`;
            if (p < 1) requestAnimationFrame(tick);
          }
          requestAnimationFrame(tick);
        });
        io.unobserve(entry.target);
      });
    },
    { threshold: 0.12 }
  );
  document.querySelectorAll(".reveal-up").forEach((el) => io.observe(el));

  /* ------------------------------------------------------------------------
     6. Load Project Data: Gallery, Curriculum & 33-Item Lab Manifest
     ------------------------------------------------------------------------ */
  let projectData = null;
  let visibleGallery = [];
  let lbIndex = 0;

  const galleryGrid = document.getElementById("galleryGrid");
  const galleryFilters = document.getElementById("galleryFilters");
  const lbModal = document.getElementById("lightboxModal");
  const lbTitle = document.getElementById("lbTitle");
  const lbMeta = document.getElementById("lbMeta");
  const lbMediaWrap = document.getElementById("lbMediaWrap");
  const lbDesc = document.getElementById("lbDesc");

  function renderVisualTile(item) {
    if (item.video) {
      return `
        <span class="gallery-video-tag">Lab Video Tour</span>
        <video src="${esc(item.video)}" poster="${esc(item.poster || item.image || "")}" autoplay loop muted playsinline preload="metadata"></video>`;
    }
    if (item.image) {
      return `<img src="${esc(item.image)}" alt="${esc(item.title)}" loading="lazy" />`;
    }
    const statMap = {
      computing: { big: "10 × Core i5", sub: "9 Student Stations + Instructor PC + 50\" Smart TV" },
      solar: { big: "1,845 Wp", sub: "3× 615WP Longi PV • Sako 2KVA • 200Ah LiFePO4" },
      community: { big: "Tech Club", sub: "Manikchari Youth-Led Innovation & Cohort 1" },
    };
    const st = statMap[item.visualTheme] || { big: item.badge || "Project", sub: item.subtitle };
    return `
      <div class="editorial-visual ${esc(item.visualTheme || "computing")}">
        <span class="visual-chip">${esc(item.badge || item.category)}</span>
        <div>
          <div class="visual-stat-big">${esc(st.big)}</div>
          <div class="visual-stat-sub">${esc(st.sub)}</div>
        </div>
      </div>`;
  }

  function renderGallery(filter = "all") {
    if (!galleryGrid || !projectData) return;
    visibleGallery =
      filter === "all"
        ? projectData.gallery
        : projectData.gallery.filter((g) => g.category === filter);

    galleryGrid.innerHTML = visibleGallery
      .map(
        (item, idx) => `
      <article class="gallery-item ${item.featured && filter === "all" ? "featured" : ""}" data-idx="${idx}" tabindex="0">
        <div class="gallery-media">${renderVisualTile(item)}</div>
        <div class="gallery-body">
          <div>
            <div class="gallery-meta">
              <span>${esc(item.date)}</span>
              <span>${esc(item.location)}</span>
            </div>
            <h3>${esc(item.title)}</h3>
            <p>${esc(item.description)}</p>
          </div>
        </div>
      </article>`
      )
      .join("");

    galleryGrid.querySelectorAll(".gallery-item").forEach((card) => {
      const open = () => openLightbox(Number(card.dataset.idx));
      card.addEventListener("click", open);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      });
    });
  }

  function openLightbox(idx) {
    if (!lbModal || !visibleGallery.length) return;
    lbIndex = (idx + visibleGallery.length) % visibleGallery.length;
    const item = visibleGallery[lbIndex];
    lbTitle.textContent = item.title;
    lbMeta.textContent = `${item.date}  •  ${item.location}`;
    lbDesc.textContent = item.description;
    if (item.video) {
      lbMediaWrap.innerHTML = `<video src="${esc(item.video)}" poster="${esc(item.poster || "")}" controls autoplay loop playsinline style="width:100%; max-height:60vh; background:#030916; display:block;"></video>`;
    } else if (item.image) {
      lbMediaWrap.innerHTML = `<img src="${esc(item.image)}" alt="${esc(item.title)}" style="width:100%; max-height:58vh; object-fit:contain; background:#030916;" />`;
    } else {
      lbMediaWrap.innerHTML = `<div style="height:280px;">${renderVisualTile(item)}</div>`;
    }
    lbModal.classList.add("open");
  }

  if (galleryFilters) {
    galleryFilters.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-filter]");
      if (!btn) return;
      galleryFilters.querySelectorAll(".filter-pill").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderGallery(btn.dataset.filter);
    });
  }

  document.getElementById("lbClose")?.addEventListener("click", () => lbModal.classList.remove("open"));
  document.getElementById("lbPrev")?.addEventListener("click", () => openLightbox(lbIndex - 1));
  document.getElementById("lbNext")?.addEventListener("click", () => openLightbox(lbIndex + 1));
  lbModal?.addEventListener("click", (e) => {
    if (e.target === lbModal) lbModal.classList.remove("open");
  });

  // Curriculum Switcher
  const moduleTabs = document.getElementById("moduleTabs");
  const moduleDetail = document.getElementById("moduleDetail");

  function renderCurriculum(activeIdx = 0) {
    if (!moduleTabs || !moduleDetail || !projectData) return;
    const mods = projectData.curriculum;
    moduleTabs.innerHTML = mods
      .map(
        (m, i) => `
      <button class="module-tab ${i === activeIdx ? "active" : ""}" data-mod="${i}" type="button">
        <span class="module-num">${esc(m.num)}</span>
        <div>
          <strong>${esc(m.title)}</strong>
          <span>${esc(m.classes)}</span>
        </div>
      </button>`
      )
      .join("");

    const cur = mods[activeIdx];
    moduleDetail.innerHTML = `
      <span class="section-eyebrow">Module ${esc(cur.num)} • ${esc(cur.classes)}</span>
      <h3 style="margin:0.45rem 0 0.5rem; font-family:var(--font-display); font-size:1.7rem; color:var(--navy);">${esc(cur.title)}</h3>
      <p style="margin:0; color:var(--ink-soft); font-size:0.95rem;">${esc(cur.focus)}</p>
      <ul class="lesson-list">
        ${cur.lessons.map((l) => `<li><span class="lesson-dot"></span><span>${esc(l)}</span></li>`).join("")}
      </ul>
    `;

    moduleTabs.querySelectorAll(".module-tab").forEach((btn) => {
      btn.addEventListener("click", () => renderCurriculum(Number(btn.dataset.mod)));
    });
  }

  // Equipment Manifest Modal
  const specsModal = document.getElementById("specsModal");
  const specsBody = document.getElementById("specsTableBody");
  document.getElementById("openSpecsBtn")?.addEventListener("click", () => specsModal?.classList.add("open"));
  document.getElementById("specsClose")?.addEventListener("click", () => specsModal?.classList.remove("open"));
  specsModal?.addEventListener("click", (e) => {
    if (e.target === specsModal) specsModal.classList.remove("open");
  });

  // Connect Modal & API Submission
  const connectModal = document.getElementById("connectModal");
  const connectForm = document.getElementById("connectForm");
  const connectStatus = document.getElementById("connectStatus");
  const openConnect = () => connectModal?.classList.add("open");
  document.getElementById("openConnectBtn")?.addEventListener("click", openConnect);
  document.getElementById("footerConnectBtn")?.addEventListener("click", openConnect);
  document.getElementById("connectClose")?.addEventListener("click", () => connectModal?.classList.remove("open"));
  connectModal?.addEventListener("click", (e) => {
    if (e.target === connectModal) connectModal.classList.remove("open");
  });

  if (connectForm && connectStatus) {
    connectForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      connectStatus.className = "status-msg";
      const payload = Object.fromEntries(new FormData(connectForm).entries());
      try {
        const res = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (res.ok && data.ok) {
          connectStatus.textContent = data.message || "Thank you! Your message has been received.";
          connectStatus.className = "status-msg ok";
          connectForm.reset();
        } else {
          connectStatus.textContent = data.error || "Please check all fields and try again.";
          connectStatus.className = "status-msg err";
        }
      } catch {
        connectStatus.textContent = "Could not reach the server right now. Please try again shortly.";
        connectStatus.className = "status-msg err";
      }
    });
  }

  // Keyboard Accessibility for Modals
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      lbModal?.classList.remove("open");
      specsModal?.classList.remove("open");
      connectModal?.classList.remove("open");
    }
    if (lbModal?.classList.contains("open")) {
      if (e.key === "ArrowLeft") openLightbox(lbIndex - 1);
      if (e.key === "ArrowRight") openLightbox(lbIndex + 1);
    }
  });

  // Hydrate All Project Sections
  fetch("/data/project.json")
    .then((r) => r.json())
    .then((data) => {
      projectData = data;
      renderGallery("all");
      renderCurriculum(0);
      if (specsBody && data.equipment) {
        specsBody.innerHTML = data.equipment
          .map(
            (e) =>
              `<tr><td>${e.no}</td><td>${esc(e.group)}</td><td><strong>${esc(e.name)}</strong></td><td>${esc(
                e.model
              )}</td><td>${esc(e.qty)}</td></tr>`
          )
          .join("");
      }
    })
    .catch(() => {
      if (galleryGrid) galleryGrid.innerHTML = `<p style="color:#94a3b8;">Unable to load gallery data.</p>`;
    });
})();
