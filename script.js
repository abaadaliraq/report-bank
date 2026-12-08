const sectionMeta = {
  "about-report": ["01", "عن التقرير", "تمهيد"],
  "year-in-numbers": ["02", "سنة بالأرقام", "مؤشرات مختارة من النشاط الرقمي والتواصل خلال فترة التقرير"],
  "digital-guides": ["03", "الأدلة والأدوات الرقمية", "وصول مباشر للمعلومة والخدمة"],
  "digital-presence": ["04", "إدارة الحضور الرقمي", "إدارة مستمرة للمحتوى والتواصل عبر القنوات الرسمية"],
  "banking-awareness": ["05", "المحتوى والتوعية المصرفية", "محتوى مبسط يربط الخدمات المصرفية باحتياجات الجمهور"],
  "paid-campaigns": ["06", "الحملات والإعلانات الممولة", "دعم المحتوى المختار بحملات مدفوعة للوصول إلى شرائح أوسع من الجمهور"],
  "communication-inquiries": ["07", "التواصل والاستفسارات", "تواصل مباشر ومستمر مع الجمهور عبر القنوات الرقمية"],
  "financial-inclusion": ["08", "الفعاليات والشمول المالي", "من التواصل الرقمي إلى الحضور المباشر مع الجمهور"],
  "institutional-materials": ["09", "التطوير والمواد المؤسسية", "تطوير طريقة ظهور المصرف وتقديم معلوماته عبر القنوات الرقمية والميدانية"],
  "initiatives-plans": ["10", "المبادرات والمقترحات والخطط", "التخطيط للمحتوى والأنشطة بما يتناسب مع الجمهور والمواسم والخدمات"],
  "annual-closing": ["11", "الخلاصة السنوية", "Closing / Annual Digital Report"],
};

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const navigationEntry = performance.getEntriesByType?.("navigation")?.[0];
const isPageReload = navigationEntry
  ? navigationEntry.type === "reload"
  : performance.navigation?.type === 1;
const reportSections = Object.keys(sectionMeta)
  .map((id) => document.getElementById(id))
  .filter(Boolean);
const primarySections = new Set(["year-in-numbers", "paid-campaigns", "communication-inquiries", "financial-inclusion"]);
const sectionBadges = new Map([
  ...Array.from(primarySections, (id) => [id, "رئيسي"]),
  ["digital-guides", "أبرز الأعمال"],
]);

const updateAccordionScrollMargins = () => {
  const topbarHeight = document.querySelector(".report-topbar")?.offsetHeight || 72;
  const scrollOffset = topbarHeight + 18;
  reportSections.forEach((section) => {
    section.querySelector(".accordion-trigger")?.style.setProperty("scroll-margin-top", `${scrollOffset}px`);
  });
};

const setPanelHeight = (section) => {
  const panel = section.querySelector(".section-content");
  if (!panel) return;
  panel.style.maxHeight = section.classList.contains("is-open") ? `${panel.scrollHeight}px` : "0px";
};

const scrollToSectionHeader = (section) => {
  const trigger = section.querySelector(".accordion-trigger");
  if (!trigger) return;

  const topbarHeight = document.querySelector(".report-topbar")?.offsetHeight || 72;
  const top = trigger.getBoundingClientRect().top + window.scrollY - topbarHeight - 18;

  window.scrollTo({
    top: Math.max(0, top),
    behavior: prefersReducedMotion ? "auto" : "smooth",
  });
};

const closeSection = (section) => {
  const trigger = section.querySelector(".accordion-trigger");
  section.classList.remove("is-open");
  trigger?.setAttribute("aria-expanded", "false");
  setPanelHeight(section);
};

const closeOtherSections = (activeId) => {
  reportSections.forEach((section) => {
    if (section.id !== activeId && section.classList.contains("is-open")) {
      closeSection(section);
    }
  });
};

const openSection = (id, shouldScroll = true) => {
  const section = document.getElementById(id);
  if (!section) return;

  closeOtherSections(id);

  const trigger = section.querySelector(".accordion-trigger");
  section.classList.add("is-open");
  trigger?.setAttribute("aria-expanded", "true");
  setPanelHeight(section);
  window.requestAnimationFrame(() => {
    section.querySelectorAll("[data-count-to], [data-value], [data-target]").forEach((item) => animateCount(item));
  });

  if (shouldScroll) {
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        scrollToSectionHeader(section);
      });
    });
  }
};

const enhanceAccordions = () => {
  reportSections.forEach((section) => {
    if (section.dataset.accordionReady === "true") return;

    const [number, title, kicker] = sectionMeta[section.id];
    const panelId = `${section.id}-content`;
    const existingChildren = Array.from(section.childNodes);
    const panel = document.createElement("div");
    const inner = document.createElement("div");
    const trigger = document.createElement("button");

    section.dataset.accordionReady = "true";
    section.classList.add("accordion-section");
    panel.id = panelId;
    panel.className = "section-content";
    inner.className = "section-content-inner";

    existingChildren.forEach((child) => inner.appendChild(child));
    panel.appendChild(inner);

    trigger.className = "accordion-trigger";
    trigger.type = "button";
    trigger.setAttribute("aria-expanded", "false");
    trigger.setAttribute("aria-controls", panelId);
    trigger.innerHTML = `
      <span class="accordion-number">${number}</span>
      <span class="accordion-text">
        <span class="accordion-title">${title}${sectionBadges.has(section.id) ? `<span class="accordion-priority">${sectionBadges.get(section.id)}</span>` : ""}</span>
        <span class="accordion-kicker">${kicker}</span>
      </span>
      <span class="accordion-icon" aria-hidden="true"></span>
    `;

    trigger.addEventListener("click", () => {
      if (section.classList.contains("is-open")) {
        closeSection(section);
      } else {
        openSection(section.id, false);
      }
    });

    section.append(trigger, panel);
    setPanelHeight(section);
  });
};

const setupNavigation = () => {
  document.querySelectorAll('a[href^="#"], [data-open-section]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const hashTarget = link.getAttribute("href")?.replace("#", "");
      const target = link.getAttribute("data-open-section") || hashTarget;
      if (!target || !sectionMeta[target]) return;

      event.preventDefault();
      history.pushState(null, "", `#${target}`);
      openSection(target);

      document.body.classList.remove("menu-open");
      document.querySelector(".menu-toggle")?.setAttribute("aria-expanded", "false");
    });
  });

  const menuToggle = document.querySelector(".menu-toggle");
  menuToggle?.addEventListener("click", () => {
    const isOpen = document.body.classList.toggle("menu-open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  const fullscreenToggle = document.querySelector(".fullscreen-toggle");
  const updateFullscreenState = () => {
    const isFullscreen = Boolean(document.fullscreenElement);
    document.body.classList.toggle("is-fullscreen", isFullscreen);
    fullscreenToggle?.setAttribute("aria-pressed", String(isFullscreen));
    fullscreenToggle?.setAttribute("aria-label", isFullscreen ? "إنهاء عرض الشاشة كاملة" : "عرض الشاشة كاملة");
    fullscreenToggle?.setAttribute("title", isFullscreen ? "إنهاء عرض الشاشة كاملة" : "عرض الشاشة كاملة");
  };

  fullscreenToggle?.addEventListener("click", async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await document.documentElement.requestFullscreen();
      }
    } catch (error) {
      console.warn("Fullscreen request was not completed.", error);
    } finally {
      updateFullscreenState();
    }
  });

  document.addEventListener("fullscreenchange", updateFullscreenState);

  window.addEventListener("scroll", () => {
    document.body.classList.toggle("is-scrolled", window.scrollY > 24);
  }, { passive: true });
};

const setupEventVideoPosters = () => {
  const posters = document.querySelectorAll(".video-poster[data-video-id]");

  const resetFrame = (frame) => {
    if (!frame) return;

    frame.classList.remove("is-playing");
    frame.querySelector(".event-video-player")?.remove();

    const poster = frame.querySelector(".video-poster");
    if (poster) {
      poster.hidden = false;
      poster.setAttribute("aria-pressed", "false");
    }
  };

  posters.forEach((poster) => {
    const image = poster.querySelector("img[data-fallback-src]");
    image?.addEventListener("error", () => {
      const fallback = image.getAttribute("data-fallback-src");
      if (fallback && image.src !== fallback) {
        image.src = fallback;
      }
    }, { once: true });

    poster.addEventListener("click", () => {
      const frame = poster.closest(".phone-frame");
      const videoId = poster.dataset.videoId;
      const title = poster.dataset.videoTitle || "YouTube Shorts";
      if (!frame || !videoId) return;

      document.querySelectorAll(".phone-frame.is-playing").forEach((activeFrame) => {
        if (activeFrame !== frame) {
          resetFrame(activeFrame);
        }
      });

      frame.querySelector(".event-video-player")?.remove();

      const iframe = document.createElement("iframe");
      iframe.className = "event-video-player";
      iframe.title = title;
      iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      iframe.allowFullscreen = true;
      iframe.src = `https://www.youtube.com/embed/${videoId}?autoplay=1&playsinline=1&rel=0`;

      frame.querySelector(".phone-screen")?.appendChild(iframe);
      poster.setAttribute("aria-pressed", "true");

      requestAnimationFrame(() => {
        frame.classList.add("is-playing");
        window.setTimeout(() => {
          poster.hidden = true;
        }, 260);
      });
    });
  });
};

const openHashSection = () => {
  const hash = decodeURIComponent(window.location.hash.replace("#", ""));
  if (hash && sectionMeta[hash]) {
    openSection(hash, true);
  }
};

enhanceAccordions();
updateAccordionScrollMargins();
setupNavigation();
setupEventVideoPosters();
window.addEventListener("hashchange", openHashSection);

const countItems = document.querySelectorAll("[data-count-to], [data-value], [data-target]");

const formatCount = (value, decimals) => {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
};

const animateCount = (item) => {
  if (item.dataset.counted === "true" || prefersReducedMotion) {
    item.dataset.counted = "true";
    return;
  }

  const target = Number(item.dataset.target || item.dataset.countTo || item.dataset.value);
  if (!Number.isFinite(target)) {
    item.dataset.counted = "true";
    return;
  }
  const prefix = item.dataset.countPrefix || "";
  const suffix = item.dataset.countSuffix || "";
  const scale = Number(item.dataset.scale || 1);
  const scaledTarget = scale > 0 ? target / scale : target;
  const decimals = item.dataset.decimals
    ? Number(item.dataset.decimals)
    : scaledTarget % 1 === 0 ? 0 : 1;
  const duration = 1400;
  const startTime = performance.now();
  const numberNode = item.querySelector(".number");

  const setCountText = (value) => {
    const displayValue = scale > 0 ? value / scale : value;
    const formatted = formatCount(displayValue, decimals);
    if (numberNode) {
      numberNode.textContent = formatted;
    } else {
      item.textContent = `${prefix}${formatted}${suffix}`;
    }
  };

  const tick = (now) => {
    const progress = Math.min((now - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = target * eased;

    setCountText(current);

    if (progress < 1) {
      requestAnimationFrame(tick);
    } else {
      setCountText(target);
      item.dataset.counted = "true";
    }
  };

  requestAnimationFrame(tick);
};

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.18 }
  );

  document.querySelectorAll(".reveal").forEach((item) => observer.observe(item));

  const countObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          countObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.45 }
  );

  countItems.forEach((item) => countObserver.observe(item));
} else {
  document.querySelectorAll(".reveal").forEach((item) => item.classList.add("is-visible"));
  countItems.forEach((item) => {
    item.dataset.counted = "true";
  });
}

window.addEventListener("load", () => {
  reportSections.forEach(setPanelHeight);
  if (!isPageReload) {
    openHashSection();
  }
});

window.addEventListener("resize", () => {
  updateAccordionScrollMargins();
  reportSections.forEach(setPanelHeight);
});
