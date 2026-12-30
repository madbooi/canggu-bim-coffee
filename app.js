(() => {
  const WA = "6281246441788";
  let lang = "en";

  // Scroll progress JS fallback
  const bar = document.getElementById("scrollProgress");
  if (bar && !CSS.supports("animation-timeline", "scroll(root)")) {
    const sync = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0})`;
    };
    window.addEventListener("scroll", sync, { passive: true });
    sync();
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const masks = document.querySelectorAll(".line-mask");
  const hasGSAP = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  const hasLenis = typeof window.Lenis !== "undefined";
  const splits = [];

  if (!reducedMotion && hasLenis) {
    const lenis = new window.Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true
    });
    if (hasGSAP) {
      window.gsap.registerPlugin(window.ScrollTrigger);
      lenis.on("scroll", window.ScrollTrigger.update);
      window.gsap.ticker.add((time) => lenis.raf(time * 1000));
      window.gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener("click", (e) => {
        const id = a.getAttribute("href");
        const target = id && id.length > 1 ? document.querySelector(id) : null;
        if (target) { e.preventDefault(); lenis.scrollTo(target, { offset: -74 }); }
      });
    });
  }

  // Bespoke sunlit editorial GSAP motion
  if (!reducedMotion && hasGSAP) {
    const plugins = [window.ScrollTrigger];
    if (window.SplitText) plugins.push(window.SplitText);
    window.gsap.registerPlugin(...plugins);
    masks.forEach((m) => m.classList.add("is-visible"));

    const tl = window.gsap.timeline({ defaults: { ease: "power3.out" } });
    const h1Span = document.querySelector(".hero h1 > span");
    if (h1Span && window.SplitText) {
      const sp = window.SplitText.create(h1Span, { type: "words", mask: "words" });
      splits.push(sp);
      tl.from(sp.words, { yPercent: 108, duration: 0.85, stagger: 0.045, clearProps: "transform" }, 0.05);
    } else if (h1Span) {
      tl.from(h1Span, { yPercent: 105, duration: 0.8, clearProps: "transform" }, 0.05);
    }
    tl.from(".eyebrow", { y: 12, opacity: 0, duration: 0.5, clearProps: "transform,opacity" }, 0)
      .from(".hero-lead", { y: 16, opacity: 0, duration: 0.6, clearProps: "transform,opacity" }, 0.28)
      .from(".hero-ctas > *", { y: 14, opacity: 0, duration: 0.45, stagger: 0.08, clearProps: "transform,opacity" }, 0.38)
      .from(".hero-frame", { y: 24, opacity: 0, duration: 0.85, clearProps: "transform,opacity" }, 0.14)
      .from(".hero-note", { y: 18, opacity: 0, duration: 0.6, clearProps: "transform,opacity" }, 0.48);

    document.querySelectorAll("section:not(.hero) .line-mask > span").forEach((span) => {
      window.gsap.from(span, {
        yPercent: 105, duration: 0.78, ease: "power3.out", clearProps: "transform",
        scrollTrigger: { trigger: span.closest(".line-mask"), start: "top 88%", once: true }
      });
    });

    window.gsap.from(".mosaic-card", {
      y: 24, opacity: 0, duration: 0.65, stagger: 0.09, ease: "power2.out", clearProps: "transform,opacity",
      scrollTrigger: { trigger: ".photo-mosaic", start: "top 84%", once: true }
    });
  } else if ("IntersectionObserver" in window && !reducedMotion) {
    document.documentElement.classList.add("js-ready");
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); } });
    }, { threshold: 0.05 });
    masks.forEach((m) => io.observe(m));
    setTimeout(() => masks.forEach((m) => m.classList.add("is-visible")), 1300);
  } else {
    masks.forEach((m) => m.classList.add("is-visible"));
  }

  // Mobile nav
  const navBtn = document.getElementById("navBtn");
  const mobileMenu = document.getElementById("mobileMenu");
  navBtn?.addEventListener("click", () => {
    const open = mobileMenu.classList.toggle("open");
    navBtn.setAttribute("aria-expanded", String(open));
    mobileMenu.setAttribute("aria-hidden", String(!open));
  });
  mobileMenu?.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => {
    mobileMenu.classList.remove("open");
    navBtn?.setAttribute("aria-expanded", "false");
    mobileMenu.setAttribute("aria-hidden", "true");
  }));

  // Interactive Menu Tabs
  const tabs = document.querySelectorAll(".tab-btn");
  const panels = document.querySelectorAll(".tab-panel");
  tabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.tab;
      tabs.forEach((t) => {
        const active = t.dataset.tab === target;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", String(active));
      });
      panels.forEach((p) => {
        const active = p.id === `panel-${target}`;
        p.classList.toggle("active", active);
        p.hidden = !active;
        if (active && !reducedMotion && hasGSAP) {
          window.gsap.fromTo(
            p.querySelectorAll(".menu-card"),
            { y: 16, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.42, stagger: 0.06, ease: "power2.out", clearProps: "transform,opacity" }
          );
        }
      });
    });
  });

  // Preset menu links fill form
  const bType = document.getElementById("bType");
  const bNotes = document.getElementById("bNotes");
  const presetIndex = { table: 0, takeaway: 1, catering: 2 };
  document.querySelectorAll("[data-preset]").forEach((el) => {
    el.addEventListener("click", () => {
      const idx = presetIndex[el.dataset.preset];
      if (typeof idx === "number" && bType && bType.options[idx]) {
        bType.selectedIndex = idx;
      }
      if (el.dataset.item && bNotes) {
        bNotes.value = el.dataset.item;
      }
    });
  });

  // Default date to tomorrow (skip Sunday)
  const bDate = document.getElementById("bDate");
  if (bDate) {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    if (d.getDay() === 0) d.setDate(d.getDate() + 1);
    bDate.value = d.toISOString().split("T")[0];
  }

  const dict = window.SITE_I18N || {};

  // WhatsApp Form Submit
  document.getElementById("bimForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const type = bType?.options[bType.selectedIndex]?.text || bType?.value || "Table Reservation";
    const date = bDate?.value || "";
    const qty = document.getElementById("bQty")?.value.trim();
    const name = document.getElementById("bName")?.value.trim();
    const notes = bNotes?.value.trim();
    const t = dict[lang] || dict.en || {};
    const lines = t._wa ? t._wa(name, type, date, qty, notes) : [
      "Hi Canggu BIM Coffee & Brunch,",
      name ? `My name is ${name}. I'd like to arrange:` : "I'd like to arrange:",
      `Request: ${type}`,
      date ? `Date: ${date}` : null,
      qty ? `Guests / Quantity: ${qty}` : null,
      notes ? `Notes: ${notes}` : null,
      "Could you confirm availability? Thank you!"
    ];
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(lines.filter(Boolean).join("\n"))}`, "_blank", "noopener");
  });

  // 10-Language Switcher with SplitText revert & RTL
  const langSelect = document.getElementById("langSelect");
  const langCode = document.getElementById("langCode");
  const applyLang = (next, persist = true) => {
    if (!next || !dict[next]) return;
    splits.forEach((s) => { try { s.revert(); } catch {} });
    lang = next;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    if (langSelect && langSelect.value !== lang) langSelect.value = lang;
    if (langCode) langCode.textContent = lang.toUpperCase();
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const k = el.dataset.i18n;
      if (typeof dict[lang][k] === "string") el.textContent = dict[lang][k];
    });
    if (persist) { try { localStorage.setItem("bws_lang", lang); } catch {} }
  };
  langSelect?.addEventListener("change", () => applyLang(langSelect.value, true));
  try {
    const saved = localStorage.getItem("bws_lang");
    if (saved && dict[saved] && saved !== "en") applyLang(saved, false);
  } catch {}
})();
