const header = document.querySelector("[data-header]");
const navToggle = document.querySelector(".nav-toggle");
const navLinks = document.querySelector(".nav-links");
const tabButtons = document.querySelectorAll(".tab-button");
const tabPanels = document.querySelectorAll(".tab-panel");
const filterButtons = document.querySelectorAll(".filter-button");
const timelineItems = document.querySelectorAll(".timeline-item");
const plannerInputs = document.querySelectorAll(".planner-form input");
const plannerCount = document.querySelector("[data-plan-count]");
const plannerNote = document.querySelector("[data-plan-note]");
const plannerReset = document.querySelector("[data-reset-plan]");
const scrollProgress = document.querySelector("[data-scroll-progress]");
const cursorGlow = document.querySelector("[data-cursor-glow]");

let latestMouseX = 0;
let latestMouseY = 0;
let cursorFrame = 0;

const updateScrollEffects = () => {
  const isScrolled = window.scrollY > 12;
  header?.classList.toggle("is-scrolled", isScrolled);

  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? window.scrollY / scrollable : 0;
  scrollProgress?.style.setProperty("transform", `scaleX(${Math.min(Math.max(progress, 0), 1)})`);
  document.documentElement.style.setProperty("--scroll-ratio", progress.toFixed(4));
  document.documentElement.style.setProperty("--hero-shift", `${Math.round(progress * 26)}px`);
};

updateScrollEffects();
window.addEventListener("scroll", updateScrollEffects, { passive: true });

if (window.matchMedia("(hover: hover) and (pointer: fine)").matches && cursorGlow) {
  document.body.classList.add("has-pointer");

  window.addEventListener(
    "pointermove",
    (event) => {
      latestMouseX = event.clientX;
      latestMouseY = event.clientY;

      if (cursorFrame) return;
      cursorFrame = window.requestAnimationFrame(() => {
        cursorGlow.style.left = `${latestMouseX}px`;
        cursorGlow.style.top = `${latestMouseY}px`;
        cursorFrame = 0;
      });
    },
    { passive: true }
  );

  document.querySelectorAll("a, button, summary, .planner-form label, .culture-cards div, .timeline-item, .stat-grid div").forEach((element) => {
    element.addEventListener("pointerenter", () => document.body.classList.add("is-hovering"));
    element.addEventListener("pointerleave", () => document.body.classList.remove("is-hovering"));
  });
}

navToggle?.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("is-open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
  header?.classList.toggle("is-open", isOpen);
  document.body.classList.toggle("menu-open", isOpen);
});

navLinks?.addEventListener("click", (event) => {
  if (!(event.target instanceof HTMLAnchorElement)) return;
  navLinks.classList.remove("is-open");
  navToggle?.setAttribute("aria-expanded", "false");
  header?.classList.remove("is-open");
  document.body.classList.remove("menu-open");
});

tabButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const target = button.dataset.tab;

    tabButtons.forEach((item) => {
      const isActive = item === button;
      item.classList.toggle("is-active", isActive);
      item.setAttribute("aria-selected", String(isActive));
    });

    tabPanels.forEach((panel) => {
      const isActive = panel.dataset.panel === target;
      panel.classList.toggle("is-active", isActive);
      panel.hidden = !isActive;
    });
  });
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter || "all";

    filterButtons.forEach((item) => item.classList.toggle("is-active", item === button));

    timelineItems.forEach((item) => {
      const categories = item.dataset.category || "";
      const shouldShow = filter === "all" || categories.split(" ").includes(filter);
      item.classList.toggle("is-hidden", !shouldShow);
    });
  });
});

const getPlan = () =>
  Array.from(plannerInputs)
    .filter((input) => input.checked)
    .map((input) => input.value);

const savePlan = () => {
  const selected = getPlan();
  localStorage.setItem("bigtoothFestivalPlan", JSON.stringify(selected));
  renderPlan(selected);
};

const renderPlan = (selected = getPlan()) => {
  if (!plannerCount || !plannerNote) return;

  plannerCount.textContent = String(selected.length);

  if (selected.length === 0) {
    plannerNote.textContent = "Select a few priorities to generate a visit note.";
    return;
  }

  if (selected.length <= 2) {
    plannerNote.textContent = `Quick stop: prioritize ${selected.join(" and ")}.`;
    return;
  }

  const visibleItems = selected.slice(0, 3).join(", ");
  plannerNote.textContent = `Balanced visit: start with ${visibleItems}, then leave room for food, music, and field activities.`;
};

try {
  const storedPlan = JSON.parse(localStorage.getItem("bigtoothFestivalPlan") || "[]");
  plannerInputs.forEach((input) => {
    input.checked = storedPlan.includes(input.value);
  });
  renderPlan(storedPlan);
} catch {
  renderPlan();
}

plannerInputs.forEach((input) => input.addEventListener("change", savePlan));

plannerReset?.addEventListener("click", () => {
  plannerInputs.forEach((input) => {
    input.checked = false;
  });
  localStorage.removeItem("bigtoothFestivalPlan");
  renderPlan([]);
});

const revealTargets = document.querySelectorAll(
  ".section-heading, .intro-copy, .status-panel, .tab-panels, .timeline-item, .location-panel, .planner-panel, .image-stack, .story-copy, .faq-list, .source-grid"
);

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12 }
  );

  revealTargets.forEach((target) => {
    target.classList.add("reveal");
    const siblingIndex = Array.from(target.parentElement?.children || []).indexOf(target);
    target.style.setProperty("--reveal-delay", `${Math.max(siblingIndex, 0) * 35}ms`);
    observer.observe(target);
  });
}

window.addEventListener("DOMContentLoaded", () => {
  if (window.lucide) {
    window.lucide.createIcons();
  }
});
