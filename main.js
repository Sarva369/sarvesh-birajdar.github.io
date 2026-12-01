(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const root = document.documentElement;

  /* ---------- Theme ---------- */
  const THEME_KEY = "portfolio-theme";
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved) root.setAttribute("data-theme", saved);
  } catch (e) { /* storage unavailable */ }

  const themeBtn = document.getElementById("themeBtn");
  const currentTheme = () =>
    root.getAttribute("data-theme") ||
    (window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = currentTheme() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
    });
  }

  /* ---------- Mobile menu ---------- */
  const menuBtn = document.getElementById("menuBtn");
  const navLinks = document.getElementById("navLinks");
  if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
    navLinks.addEventListener("click", (e) => {
      if (e.target.closest("a")) {
        navLinks.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---------- Scroll progress ---------- */
  const progress = document.querySelector(".progress");
  const onScroll = () => {
    if (!progress) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + "%";
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Cursor glow ---------- */
  const glow = document.querySelector(".cursor-glow");
  if (glow && finePointer && !reduceMotion) {
    window.addEventListener("pointermove", (e) => {
      glow.style.opacity = "1";
      glow.style.left = e.clientX + "px";
      glow.style.top = e.clientY + "px";
    });
    document.addEventListener("mouseleave", () => (glow.style.opacity = "0"));
  }

  /* ---------- Typing effect ---------- */
  const typed = document.getElementById("typed");
  if (typed) {
    const roles = [
      "Senior Angular Developer",
      "Enterprise UI for banking and insurance",
      "Micro-frontend builder",
      "Exploring AI with Python, RAG and MCP",
    ];
    if (reduceMotion) {
      typed.textContent = roles[0];
    } else {
      let r = 0, i = 0, deleting = false;
      const tick = () => {
        const word = roles[r];
        typed.textContent = word.slice(0, i);
        let delay = deleting ? 28 : 62;
        if (!deleting && i === word.length) { delay = 1700; deleting = true; }
        else if (deleting && i === 0) { deleting = false; r = (r + 1) % roles.length; delay = 380; }
        i += deleting ? -1 : 1;
        setTimeout(tick, delay);
      };
      tick();
    }
  }

  /* ---------- Avatar tilt + floating chips ---------- */
  const stage = document.querySelector(".stage");
  if (stage && finePointer && !reduceMotion) {
    const avatar = stage.querySelector(".avatar");
    const chips = stage.querySelectorAll(".chip-float");
    stage.addEventListener("pointermove", (e) => {
      const b = stage.getBoundingClientRect();
      const x = (e.clientX - b.left) / b.width - 0.5;
      const y = (e.clientY - b.top) / b.height - 0.5;
      avatar.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 12}deg)`;
      chips.forEach((c, i) => {
        const depth = 14 + i * 6;
        c.style.transform = `translate(${x * depth}px, ${y * depth}px)`;
      });
    });
    stage.addEventListener("pointerleave", () => {
      avatar.style.transform = "";
      chips.forEach((c) => (c.style.transform = ""));
    });
  }

  /* ---------- Project window tilt ---------- */
  if (finePointer && !reduceMotion) {
    document.querySelectorAll(".project-art").forEach((art) => {
      const win = art.querySelector(".window");
      if (!win) return;
      art.addEventListener("pointermove", (e) => {
        const b = art.getBoundingClientRect();
        const x = (e.clientX - b.left) / b.width - 0.5;
        const y = (e.clientY - b.top) / b.height - 0.5;
        win.style.transform = `perspective(700px) rotateY(${x * 16}deg) rotateX(${-y * 14}deg)`;
      });
      art.addEventListener("pointerleave", () => (win.style.transform = ""));
    });
  }

  /* ---------- Counters ---------- */
  const counters = document.querySelectorAll("[data-count]");
  if (counters.length) {
    const run = (el) => {
      const target = parseFloat(el.dataset.count);
      const suffix = el.dataset.suffix || "";
      const prefix = el.dataset.prefix || "";
      if (reduceMotion) { el.textContent = prefix + target + suffix; return; }
      const start = performance.now(), dur = 1400;
      const step = (now) => {
        const t = Math.min((now - start) / dur, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = prefix + Math.round(target * eased) + suffix;
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { run(en.target); io.unobserve(en.target); } });
    }, { threshold: 0.6 });
    counters.forEach((c) => io.observe(c));
  }

  /* ---------- Skill tabs ---------- */
  const tabs = document.getElementById("skillTabs");
  const panel = document.getElementById("skillPanel");
  if (tabs && panel) {
    const data = {
      All: [],
      Frontend: [["Angular", "11, 13, 17+"], ["TypeScript"], ["JavaScript"], ["HTML5"], ["CSS3"], ["Webpack 5"]],
      "State management": [["RxJS"], ["NgRx"], ["Signals"]],
      Architecture: [["Micro-frontend"], ["Module Federation"], ["Single Spa"], ["PWA"]],
      "UI libraries": [["Angular Material"], ["Bootstrap"]],
      Testing: [["Jest"], ["Jasmine"], ["Karma"]],
      "Tools and DevOps": [["Git"], ["Postman"], ["Swagger"], ["VS Code"], ["Jira"], ["GitHub Copilot"], ["Claude"], ["Azure DevOps CI/CD"]],
      "AI and data": [["Machine Learning"], ["MCP"], ["RAG"], ["Prompt Engineering"], ["PostgreSQL"]],
      Analytics: [["Google Analytics"], ["Adobe Analytics"]],
    };
    data.All = Object.entries(data).filter(([k]) => k !== "All").flatMap(([, v]) => v);

    const render = (key) => {
      panel.innerHTML = "";
      data[key].forEach(([name, note], i) => {
        const el = document.createElement("span");
        el.className = "skill";
        el.style.animationDelay = Math.min(i * 28, 600) + "ms";
        el.innerHTML = "<i></i>";
        el.append(document.createTextNode(name));
        if (note) {
          const s = document.createElement("small");
          s.textContent = note;
          el.append(s);
        }
        panel.append(el);
      });
    };

    Object.keys(data).forEach((key, idx) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "tab";
      b.role = "tab";
      b.textContent = key;
      b.setAttribute("aria-selected", idx === 0 ? "true" : "false");
      b.addEventListener("click", () => {
        tabs.querySelectorAll(".tab").forEach((t) => t.setAttribute("aria-selected", "false"));
        b.setAttribute("aria-selected", "true");
        render(key);
      });
      tabs.append(b);
    });
    render("All");
  }

  /* ---------- Expandable role cards ---------- */
  document.querySelectorAll(".role-card").forEach((card) => {
    const btn = card.querySelector(".more-btn");
    if (!btn) return;
    btn.addEventListener("click", () => {
      const open = card.classList.toggle("open");
      btn.textContent = open ? "Show fewer highlights" : "Show all highlights";
      btn.setAttribute("aria-expanded", String(open));
    });
  });

  /* ---------- Copy email ---------- */
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const original = btn.textContent;
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        btn.textContent = "Copied";
      } catch (e) {
        btn.textContent = "Press Ctrl+C";
      }
      setTimeout(() => (btn.textContent = original), 1600);
    });
  });

  /* ---------- Certificate viewer ---------- */
  const lightbox = document.getElementById("lightbox");
  const certTriggers = document.querySelectorAll("[data-full]");
  if (lightbox && typeof lightbox.showModal === "function") {
    const lbImg = lightbox.querySelector("img");
    const lbCap = lightbox.querySelector("figcaption");
    const lbPdf = lightbox.querySelector(".lb-pdf");
    let opener = null;
    certTriggers.forEach((el) => {
      el.addEventListener("click", () => {
        opener = el;
        lbImg.src = el.dataset.full;
        lbImg.alt = el.dataset.alt || el.dataset.caption || "";
        lbCap.textContent = el.dataset.caption || "";
        if (lbPdf) {
          if (el.dataset.pdf) { lbPdf.href = el.dataset.pdf; lbPdf.hidden = false; }
          else { lbPdf.hidden = true; lbPdf.removeAttribute("href"); }
        }
        lightbox.showModal();
      });
    });
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox || e.target.closest(".lb-close")) lightbox.close();
    });
    lightbox.addEventListener("close", () => {
      lbImg.removeAttribute("src");
      if (opener) opener.focus();
    });
  } else {
    certTriggers.forEach((el) => el.addEventListener("click", () => window.open(el.dataset.full, "_blank", "noopener")));
  }

  /* ---------- Footer year ---------- */
  const yr = document.getElementById("year");
  if (yr) yr.textContent = new Date().getFullYear();
})();
