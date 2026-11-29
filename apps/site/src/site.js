// Theme toggle, floating nav and phone menu, copy button, the hero call timeline
// and the GitHub star count. The page reads fine without this script.

(function () {
  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Theme
  const toggle = document.getElementById("theme-toggle");
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const currentTheme = () => root.dataset.theme || (media.matches ? "dark" : "light");
  const updateThemeLabel = () => {
    toggle.setAttribute("aria-label", `Switch to ${currentTheme() === "dark" ? "light" : "dark"} theme`);
  };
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

  function onScroll() {
    nav.classList.toggle("is-scrolled", window.scrollY > 8);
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
    const label = button.querySelector("span");
    button.addEventListener("click", async () => {
      const source = document.getElementById(button.dataset.copy);
      if (!source) return;
      try {
        await navigator.clipboard.writeText(source.textContent.trim());
        label.textContent = "Copied";
      } catch (error) {
        label.textContent = "Select and copy";
      }
      window.setTimeout(() => {
        label.textContent = "Copy";
      }, 1600);
    });
  }

  // Hero: one scripted standup, played on a clock that only runs while the
  // window is on screen and the tab is visible. The HTML holds the finished
  // state, which is what people see without JavaScript or with reduced motion.
  const live = document.querySelector("[data-live]");
  if (live && !reduceMotion.matches && "IntersectionObserver" in window) {
    const LOOP = 27000;
    const END_AT = 14600; // the host ends the call
    const views = [...live.querySelectorAll(".win, .pcall")];
    const clocks = [...live.querySelectorAll("[data-clock]")];

    // Split each caption into words that appear like interim results.
    const captions = [];
    for (const view of views) {
      const keep = view.classList.contains("pcall") ? 2 : 3;
      const lines = [...view.querySelectorAll("[data-caps] li")];
      lines.forEach((line, index) => {
        const words = [];
        for (const part of line.querySelectorAll("span, em")) {
          const text = part.textContent;
          part.textContent = "";
          for (const word of text.split(" ")) {
            const span = document.createElement("span");
            span.className = "w";
            span.textContent = word + " ";
            part.appendChild(span);
            words.push(span);
          }
        }
        captions.push({ line, words, lines, index, keep, at: Number(line.dataset.at), speaker: line.dataset.speaker });
      });
    }

    const timed = [...live.querySelectorAll("[data-at]")].filter((el) => !el.closest("[data-caps]"));
    const typers = [...live.querySelectorAll("[data-type]")].map((el) => ({ el, text: el.textContent, at: Number(el.dataset.at) }));
    const tiles = [...live.querySelectorAll(".tile")];
    const speakers = captions.filter((c, i, all) => all.findIndex((o) => o.at === c.at) === i);

    let clock = 0;
    let last = 0;
    let frame = 0;
    let visible = false;

    function render(t) {
      const ended = t >= END_AT;
      live.classList.toggle("is-ended", ended);

      for (const c of captions) {
        const shown = t >= c.at;
        c.line.classList.toggle("is-shown", shown);
        const progress = Math.floor((t - c.at) / 140);
        c.words.forEach((word, i) => word.classList.toggle("is-in", shown && i <= progress));
      }
      // Keep the newest lines in each view; older ones scroll away.
      for (const view of views) {
        const lines = [...view.querySelectorAll("[data-caps] li.is-shown")];
        const keep = view.classList.contains("pcall") ? 2 : 3;
        view.querySelectorAll("[data-caps] li").forEach((line) => {
          const position = lines.indexOf(line);
          line.classList.toggle("is-gone", position !== -1 && position < lines.length - keep);
          line.classList.toggle("is-last", position !== -1 && position === lines.length - 1);
        });
      }

      // The person whose line is newest is speaking, for about 2.4 seconds.
      let speaking = null;
      for (const s of speakers) if (t >= s.at && t < s.at + 2400 && !ended) speaking = s.speaker;
      for (const tile of tiles) tile.classList.toggle("is-speaking", tile.dataset.person === speaking);

      for (const el of timed) el.classList.toggle("is-in", t >= Number(el.dataset.at));
      for (const typer of typers) {
        const count = t < typer.at ? 0 : Math.floor((t - typer.at) / 18);
        typer.el.textContent = typer.text.slice(0, count);
      }

      const seconds = 14 * 60 + 2 + Math.floor(Math.min(t, END_AT) / 1000);
      const stamp = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
      for (const el of clocks) el.textContent = stamp;
    }

    function tick(now) {
      clock = (clock + Math.min(100, now - last)) % LOOP;
      last = now;
      render(clock);
      frame = window.requestAnimationFrame(tick);
    }

    function setRunning(run) {
      window.cancelAnimationFrame(frame);
      if (run) {
        last = performance.now();
        frame = window.requestAnimationFrame(tick);
      }
    }

    live.classList.add("is-playing");
    render(0);
    new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      setRunning(visible && !document.hidden);
    }).observe(live);
    document.addEventListener("visibilitychange", () => setRunning(visible && !document.hidden));
    reduceMotion.addEventListener("change", () => {
      if (!reduceMotion.matches) return;
      setRunning(false);
      live.classList.remove("is-playing");
      render(LOOP - 1);
    });
  }

  // GitHub stars, shown only once there are enough to mean something.
  const starCount = document.getElementById("star-count");
  if (starCount && window.fetch) {
    fetch("https://api.github.com/repos/Kastarter/openmeet", { headers: { Accept: "application/vnd.github+json" } })
      .then((response) => (response.ok ? response.json() : null))
      .then((repo) => {
        const stars = repo && repo.stargazers_count;
        if (!stars || stars < 50) return;
        starCount.textContent = stars >= 1000 ? `${(stars / 1000).toFixed(1).replace(/\.0$/, "")}K` : String(stars);
      })
      .catch(() => {});
  }
})();

// A closer look: filters and the full-size viewer.
(() => {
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
  const dialog = document.getElementById("zoom");
  const image = document.getElementById("zoom-img");
  if (!dialog || !image || typeof dialog.showModal !== "function") return;
  for (const button of document.querySelectorAll(".gcard-zoom")) {
    button.addEventListener("click", () => {
      image.src = button.dataset.zoom;
      image.alt = button.dataset.zoomAlt || "";
      dialog.showModal();
    });
  }
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
})();
