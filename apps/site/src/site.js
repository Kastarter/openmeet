// Theme toggle, menu, copy button, step stage, gallery filter, scroll reveals
// and the GitHub star count. The page reads fine without this script.

(function () {
  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Theme
  const toggle = document.getElementById("theme-toggle");
  const media = window.matchMedia("(prefers-color-scheme: dark)");

  function currentTheme() {
    return root.dataset.theme || (media.matches ? "dark" : "light");
  }

  function updateThemeLabel() {
    const next = currentTheme() === "dark" ? "light" : "dark";
    toggle.setAttribute("aria-label", `Switch to ${next} theme`);
  }

  if (toggle) {
    updateThemeLabel();
    media.addEventListener("change", updateThemeLabel);
    toggle.addEventListener("click", () => {
      const next = currentTheme() === "dark" ? "light" : "dark";
      root.dataset.theme = next;
      try {
        localStorage.setItem("openmeet-site-theme", next);
      } catch (error) {
        // Private windows can block storage; the theme still applies for this visit.
      }
      updateThemeLabel();
    });
  }

  // Nav: translucent once the page scrolls, and a menu on small screens.
  const nav = document.getElementById("nav");
  const menu = document.getElementById("nav-menu");
  const menuToggle = document.getElementById("menu-toggle");

  // Over a dark panel the nav turns light-on-dark, so the logo and links stay readable.
  const darkPanels = [...document.querySelectorAll(".features-panel, .closing-panel")];
  function onScroll() {
    nav.classList.toggle("is-scrolled", window.scrollY > 8);
    const probe = 40;
    nav.classList.toggle(
      "on-dark",
      darkPanels.some((panel) => {
        const box = panel.getBoundingClientRect();
        return box.top <= probe && box.bottom >= probe;
      }),
    );
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  function setMenu(open) {
    menu.classList.toggle("is-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  if (menuToggle && menu) {
    menuToggle.addEventListener("click", () => setMenu(menuToggle.getAttribute("aria-expanded") !== "true"));
    menu.addEventListener("click", (event) => {
      if (event.target.closest("a")) setMenu(false);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
        setMenu(false);
        menuToggle.focus();
      }
    });
    document.addEventListener("click", (event) => {
      if (!nav.contains(event.target)) setMenu(false);
    });
  }

  // Copy the install command.
  for (const button of document.querySelectorAll("[data-copy]")) {
    button.addEventListener("click", async () => {
      const source = document.getElementById(button.dataset.copy);
      if (!source) return;
      try {
        await navigator.clipboard.writeText(source.textContent.trim());
        button.textContent = "Copied";
      } catch (error) {
        button.textContent = "Select and copy";
      }
      window.setTimeout(() => {
        button.textContent = "Copy";
      }, 2000);
    });
  }

  // How it works: the sticky picture follows the step in the middle of the screen.
  const steps = [...document.querySelectorAll(".step")];
  const stageItems = [...document.querySelectorAll(".stage-item")];
  const dots = [...document.querySelectorAll(".stage-dots span")];
  const caption = document.getElementById("stage-caption");

  // Each step holds its own mockup (shown inline on phones). On wide screens
  // the stage shows a copy of it.
  steps.forEach((step, i) => {
    const mock = step.querySelector(".mock");
    if (mock && stageItems[i]) stageItems[i].appendChild(mock.cloneNode(true));
  });

  // The agent reply types itself in when its step becomes active.
  const typers = new Map();
  function typeIn(element) {
    const full = element.dataset.text || (element.dataset.text = element.textContent);
    window.clearInterval(typers.get(element));
    if (reduceMotion.matches) {
      element.textContent = full;
      return;
    }
    const mock = element.closest(".mock");
    let shown = 0;
    element.textContent = "";
    element.classList.add("is-typing");
    mock.classList.add("is-typing");
    const timer = window.setInterval(() => {
      shown = Math.min(full.length, shown + 3);
      element.textContent = full.slice(0, shown);
      if (shown >= full.length) {
        window.clearInterval(timer);
        element.classList.remove("is-typing");
        mock.classList.remove("is-typing");
      }
    }, 40);
    typers.set(element, timer);
  }

  function activate(index) {
    const changed = steps[index] && !steps[index].classList.contains("is-active");
    steps.forEach((step, i) => step.classList.toggle("is-active", i === index));
    stageItems.forEach((item, i) => item.classList.toggle("is-active", i === index));
    dots.forEach((dot, i) => dot.classList.toggle("is-active", i === index));
    if (caption && steps[index]) caption.textContent = steps[index].dataset.caption || "";
    if (changed) {
      const scopes = [steps[index], stageItems[index]].filter(Boolean);
      scopes.forEach((scope) => scope.querySelectorAll(".m-type").forEach(typeIn));
    }
  }

  if ("IntersectionObserver" in window && steps.length) {
    const stepObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) activate(steps.indexOf(entry.target));
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    steps.forEach((step) => stepObserver.observe(step));
  }

  // Gallery filter.
  const filters = [...document.querySelectorAll(".filter")];
  const cards = [...document.querySelectorAll(".gcard")];
  for (const filter of filters) {
    filter.addEventListener("click", () => {
      const value = filter.dataset.filter;
      filters.forEach((other) => other.setAttribute("aria-pressed", String(other === filter)));
      cards.forEach((card) => {
        card.hidden = value !== "all" && card.dataset.cat !== value;
      });
    });
  }

  // Scroll reveals.
  const reveals = document.querySelectorAll(".reveal");
  if (!reduceMotion.matches && "IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 },
    );
    reveals.forEach((element) => revealObserver.observe(element));
  } else {
    reveals.forEach((element) => element.classList.add("is-visible"));
  }

  // GitHub stars, shown only once there are some.
  const starCount = document.getElementById("star-count");
  if (starCount && window.fetch) {
    fetch("https://api.github.com/repos/Kastarter/openmeet", { headers: { Accept: "application/vnd.github+json" } })
      .then((response) => (response.ok ? response.json() : null))
      .then((repo) => {
        const stars = repo && repo.stargazers_count;
        if (!stars) return;
        starCount.textContent = stars >= 1000 ? `${(stars / 1000).toFixed(1).replace(/\.0$/, "")}K` : String(stars);
      })
      .catch(() => {});
  }
})();
