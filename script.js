(() => {
  "use strict";

  const root = document.documentElement;
  root.classList.add("js-enabled");

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

  /* ------------------------------------------------------------------------
     Footer Year
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     Mobile Navigation Toggle
     ------------------------------------------------------------------------ */
  const navToggle = document.getElementById("nav-toggle");
  const navMenu = document.getElementById("nav-menu");
  const navLinks = Array.from(document.querySelectorAll(".nav__link"));

  function setMenuOpen(open) {
    if (!navToggle || !navMenu) return;
    navToggle.setAttribute("aria-expanded", String(open));
    navMenu.classList.toggle("is-open", open);
  }

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const expanded = navToggle.getAttribute("aria-expanded") === "true";
      setMenuOpen(!expanded);
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 720) {
        setMenuOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Sticky Header Scroll State & Scroll Progress Bar
     ------------------------------------------------------------------------ */
  const header = document.getElementById("site-header");
  const progressBar = document.getElementById("scroll-progress");
  let scrollTicking = false;

  function updateScrollUI() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    if (header) {
      header.classList.toggle("is-scrolled", scrollTop > 16);
    }
    if (progressBar) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0;
      progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }
    scrollTicking = false;
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        window.requestAnimationFrame(updateScrollUI);
      }
    },
    { passive: true }
  );
  updateScrollUI();

  /* ------------------------------------------------------------------------
     Active Navigation Link Highlight
     ------------------------------------------------------------------------ */
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  if ("IntersectionObserver" in window && sections.length > 0) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute("id");
          navLinks.forEach((link) => {
            const href = link.getAttribute("href");
            link.classList.toggle("is-active", href === `#${id}`);
          });
        });
      },
      { rootMargin: "-38% 0px -52% 0px" }
    );
    sections.forEach((section) => navObserver.observe(section));
  }

  /* ------------------------------------------------------------------------
     Typing Role Text (Disabled for Reduced Motion)
     ------------------------------------------------------------------------ */
  const typingEl = document.getElementById("typing-text");
  let typingTimer = null;

  function stopTyping() {
    if (typingTimer !== null) {
      window.clearTimeout(typingTimer);
      typingTimer = null;
    }
    if (typingEl) {
      typingEl.textContent = "Frontend & Full-Stack Developer";
    }
  }

  function startTyping() {
    if (!typingEl || prefersReducedMotion.matches) {
      stopTyping();
      return;
    }

    const words = ["Frontend Developer", "Full-Stack Developer", "B.Tech AI & ML Student", "Cyber Security Learner"];
    let wordIndex = 0;
    let charIndex = words[0].length;
    let isDeleting = true;

    typingEl.textContent = words[0];

    function tick() {
      if (prefersReducedMotion.matches) {
        stopTyping();
        return;
      }

      const currentWord = words[wordIndex];
      if (isDeleting) {
        charIndex -= 1;
        typingEl.textContent = currentWord.slice(0, charIndex);
      } else {
        charIndex += 1;
        typingEl.textContent = currentWord.slice(0, charIndex);
      }

      let delay = isDeleting ? 42 : 76;

      if (!isDeleting && charIndex === currentWord.length) {
        isDeleting = true;
        delay = 1800;
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        wordIndex = (wordIndex + 1) % words.length;
        delay = 360;
      }

      typingTimer = window.setTimeout(tick, delay);
    }

    typingTimer = window.setTimeout(tick, 1700);
  }

  startTyping();

  /* ------------------------------------------------------------------------
     Scroll Reveal & Animated Counters
     ------------------------------------------------------------------------ */
  const revealItems = Array.from(document.querySelectorAll(".reveal"));
  const counters = Array.from(document.querySelectorAll(".counter"));

  function formatCounter(el, value) {
    const decimals = Number(el.dataset.decimals || 0);
    const suffix = el.dataset.suffix || "";
    const formatted = decimals > 0 ? value.toFixed(decimals) : Math.round(value).toString();
    return `${formatted}${suffix}`;
  }

  function animateCounter(el) {
    if (el.dataset.animated === "true") return;
    el.dataset.animated = "true";

    const target = Number(el.dataset.target);
    if (!Number.isFinite(target)) return;

    if (prefersReducedMotion.matches) {
      el.textContent = formatCounter(el, target);
      return;
    }

    const duration = 1250;
    const startTime = performance.now();

    function frame(now) {
      if (prefersReducedMotion.matches) {
        el.textContent = formatCounter(el, target);
        return;
      }
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = formatCounter(el, target * eased);

      if (progress < 1) {
        window.requestAnimationFrame(frame);
      } else {
        el.textContent = formatCounter(el, target);
      }
    }

    el.textContent = formatCounter(el, 0);
    window.requestAnimationFrame(frame);
  }

  if (prefersReducedMotion.matches || !("IntersectionObserver" in window)) {
    revealItems.forEach((el) => el.classList.add("is-visible"));
    counters.forEach((el) => {
      const target = Number(el.dataset.target);
      if (Number.isFinite(target)) {
        el.textContent = formatCounter(el, target);
      }
    });
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -30px 0px" }
    );

    revealItems.forEach((el) => revealObserver.observe(el));

    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.5 }
    );

    counters.forEach((el) => counterObserver.observe(el));
  }

  /* ------------------------------------------------------------------------
     3D Tilt & Spotlight Glow on Cards (Fine Pointer + Motion Allowed)
     ------------------------------------------------------------------------ */
  const tiltCards = Array.from(document.querySelectorAll(".tilt-card"));

  tiltCards.forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      if (prefersReducedMotion.matches || !isFinePointer.matches) return;

      const rect = card.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const px = (x / rect.width) * 100;
      const py = (y / rect.height) * 100;

      card.style.setProperty("--mx", `${px.toFixed(1)}%`);
      card.style.setProperty("--my", `${py.toFixed(1)}%`);

      const rotateY = ((x / rect.width) - 0.5) * 7;
      const rotateX = ((y / rect.height) - 0.5) * -7;
      card.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-3px)`;
    });

    card.addEventListener("pointerleave", () => {
      card.style.transform = "";
    });
  });

  /* ------------------------------------------------------------------------
     Copy Email Button
     ------------------------------------------------------------------------ */
  const copyBtn = document.getElementById("copy-email");
  const copyLabel = document.getElementById("copy-email-label");
  const copyStatus = document.getElementById("copy-status");
  let copyResetTimer = null;

  if (copyBtn && copyLabel) {
    copyBtn.addEventListener("click", async () => {
      const email = copyBtn.dataset.email || "narasimhasai1012@gmail.com";
      let copied = false;

      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(email);
          copied = true;
        } catch {
          copied = false;
        }
      }

      if (!copied) {
        const helper = document.createElement("textarea");
        helper.value = email;
        helper.setAttribute("readonly", "");
        helper.style.position = "fixed";
        helper.style.opacity = "0";
        document.body.appendChild(helper);
        helper.select();
        try {
          copied = document.execCommand("copy");
        } catch {
          copied = false;
        }
        document.body.removeChild(helper);
      }

      const msg = copied ? "Email Copied" : "Copy failed — use email link";
      copyLabel.textContent = msg;
      if (copyStatus) {
        copyStatus.textContent = copied
          ? `Copied ${email} to clipboard.`
          : `Could not copy automatically. Email address is ${email}.`;
      }

      if (copyResetTimer !== null) {
        window.clearTimeout(copyResetTimer);
      }
      copyResetTimer = window.setTimeout(() => {
        copyLabel.textContent = "Copy Email";
        if (copyStatus) copyStatus.textContent = "";
      }, 2400);
    });
  }

  /* ------------------------------------------------------------------------
     Particle Network Reacting to Cursor (Canvas)
     ------------------------------------------------------------------------ */
  const canvas = document.getElementById("particle-canvas");
  const ctx = canvas ? canvas.getContext("2d") : null;
  let rafId = null;
  let particles = [];
  let width = 0;
  let height = 0;
  let resizeTimer = null;

  const pointer = {
    x: null,
    y: null,
    radius: 145
  };

  function buildParticles() {
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const isMobile = width < 720;
    const count = isMobile ? 28 : Math.min(68, Math.floor((width * height) / 20000));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.42,
      vy: (Math.random() - 0.5) * 0.42,
      radius: Math.random() * 1.7 + 1.1,
      amber: Math.random() > 0.76
    }));
  }

  function renderParticles() {
    if (!ctx || prefersReducedMotion.matches || document.hidden) {
      rafId = null;
      return;
    }

    ctx.clearRect(0, 0, width, height);
    const maxLinkDist = width < 720 ? 105 : 138;

    for (let i = 0; i < particles.length; i += 1) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;

      if (p.x <= 0 || p.x >= width) p.vx *= -1;
      if (p.y <= 0 || p.y >= height) p.vy *= -1;

      if (pointer.x !== null && pointer.y !== null) {
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 0 && dist < pointer.radius) {
          const force = (pointer.radius - dist) / pointer.radius;
          p.x += (dx / dist) * force * 1.35;
          p.y += (dy / dist) * force * 1.35;
        }
      }

      p.x = Math.min(Math.max(p.x, 0), width);
      p.y = Math.min(Math.max(p.y, 0), height);

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = p.amber ? "rgba(255, 196, 107, 0.72)" : "rgba(143, 211, 255, 0.68)";
      ctx.fill();

      for (let j = i + 1; j < particles.length; j += 1) {
        const q = particles[j];
        const dx = p.x - q.x;
        const dy = p.y - q.y;
        const dist = Math.hypot(dx, dy);
        if (dist < maxLinkDist) {
          const alpha = (1 - dist / maxLinkDist) * 0.22;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = `rgba(143, 211, 255, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 0.85;
          ctx.stroke();
        }
      }

      if (pointer.x !== null && pointer.y !== null) {
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const dist = Math.hypot(dx, dy);
        if (dist < pointer.radius) {
          const alpha = (1 - dist / pointer.radius) * 0.34;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.strokeStyle = `rgba(255, 196, 107, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 0.9;
          ctx.stroke();
        }
      }
    }

    rafId = window.requestAnimationFrame(renderParticles);
  }

  function startParticles() {
    if (!canvas || !ctx || prefersReducedMotion.matches || document.hidden) return;
    if (particles.length === 0) buildParticles();
    if (rafId === null) {
      rafId = window.requestAnimationFrame(renderParticles);
    }
  }

  function stopParticles() {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (ctx) {
      ctx.clearRect(0, 0, width, height);
    }
  }

  window.addEventListener(
    "pointermove",
    (event) => {
      if (!isFinePointer.matches) return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
    },
    { passive: true }
  );

  document.addEventListener("pointerleave", () => {
    pointer.x = null;
    pointer.y = null;
  });

  window.addEventListener("resize", () => {
    if (resizeTimer !== null) window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      if (!prefersReducedMotion.matches) {
        buildParticles();
        startParticles();
      }
    }, 180);
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopParticles();
    } else {
      startParticles();
    }
  });

  prefersReducedMotion.addEventListener("change", (event) => {
    if (event.matches) {
      stopParticles();
      stopTyping();
      tiltCards.forEach((card) => {
        card.style.transform = "";
      });
      revealItems.forEach((el) => el.classList.add("is-visible"));
      counters.forEach((el) => {
        const target = Number(el.dataset.target);
        if (Number.isFinite(target)) el.textContent = formatCounter(el, target);
      });
    } else {
      buildParticles();
      startParticles();
      startTyping();
    }
  });

  startParticles();
})();
