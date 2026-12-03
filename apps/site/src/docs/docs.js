// Docs: theme toggle, phone sidebar, copy buttons, "On this page" highlight
// and the search dialog. Pages read fine without this script.

(function () {
  const root = document.documentElement;
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

  // Theme (same storage key as the landing page)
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
        // Storage can be blocked; the theme still applies for this visit.
      }
      updateThemeLabel();
    });
  }

  if (!isMac) {
    for (const key of document.querySelectorAll("[data-mod-key]")) key.textContent = "Ctrl ";
  }

  // Phone and tablet: the sidebar slides over the page.
  const sidebar = document.getElementById("docs-sidebar");
  const sidebarToggle = document.getElementById("sidebar-toggle");
  const scrim = document.querySelector(".sidebar-scrim");
  const wide = window.matchMedia("(min-width: 1024px)");

  function setSidebar(open) {
    if (!sidebar || !sidebarToggle) return;
    sidebar.classList.toggle("is-open", open);
    scrim.hidden = !open;
    document.body.classList.toggle("sidebar-open", open);
    sidebarToggle.setAttribute("aria-expanded", String(open));
    sidebarToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    if (open) {
      const panel = sidebar.querySelector(".sidebar-panel");
      panel.focus({ preventScroll: true });
      sidebar.querySelector('[aria-current="page"]')?.scrollIntoView({ block: "center" });
    }
  }

  if (sidebarToggle && sidebar) {
    sidebarToggle.addEventListener("click", () => setSidebar(sidebarToggle.getAttribute("aria-expanded") !== "true"));
    scrim.addEventListener("click", () => setSidebar(false));
    sidebar.addEventListener("click", (event) => {
      if (event.target.closest("a")) setSidebar(false);
      if (event.target.closest("[data-sidebar-close]")) {
        setSidebar(false);
        sidebarToggle.focus();
      }
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && sidebar.classList.contains("is-open")) {
        setSidebar(false);
        sidebarToggle.focus();
      }
    });
    wide.addEventListener("change", () => setSidebar(false));
  }

  // Keep the current page visible in a long sidebar.
  if (wide.matches) {
    const current = sidebar?.querySelector('[aria-current="page"]');
    const panel = sidebar?.querySelector(".sidebar-panel");
    if (current && panel) {
      const box = current.getBoundingClientRect();
      const frame = panel.getBoundingClientRect();
      if (box.bottom > frame.bottom - 40) panel.scrollTop += box.top - frame.top - frame.height / 3;
    }
  }

  // Copy buttons
  async function copyText(text, button, label) {
    const labelNode = button.querySelector("span");
    const original = labelNode ? labelNode.textContent : "";
    try {
      await navigator.clipboard.writeText(text);
      if (labelNode) labelNode.textContent = label;
    } catch (error) {
      if (labelNode) labelNode.textContent = "Press Ctrl+C to copy";
    }
    button.setAttribute("data-copied", "");
    window.setTimeout(() => {
      button.removeAttribute("data-copied");
      if (labelNode) labelNode.textContent = original;
    }, 1800);
  }

  for (const button of document.querySelectorAll(".code-copy")) {
    button.addEventListener("click", () => {
      const code = button.parentElement.querySelector("code");
      copyText(code.textContent.replace(/\n$/, ""), button, "Copied");
    });
  }

  for (const button of document.querySelectorAll("[data-copy-markdown]")) {
    button.addEventListener("click", async () => {
      try {
        const response = await fetch(button.dataset.copyMarkdown);
        if (!response.ok) throw new Error(String(response.status));
        copyText(await response.text(), button, "Copied");
      } catch (error) {
        const labelNode = button.querySelector("span");
        labelNode.textContent = "Could not load the Markdown";
        window.setTimeout(() => (labelNode.textContent = "Copy Markdown"), 2000);
      }
    });
  }

  for (const button of document.querySelectorAll("[data-copy-prompt]")) {
    button.addEventListener("click", () => copyText(button.dataset.copyPrompt, button, "Prompt copied. Paste it into your coding agent."));
  }

  // On this page: highlight the heading being read.
  const tocLinks = [...document.querySelectorAll(".docs-toc .toc-list a")];
  const targets = tocLinks.map((link) => document.getElementById(decodeURIComponent(link.hash.slice(1)))).filter(Boolean);
  if (tocLinks.length && targets.length) {
    let ticking = false;
    const update = () => {
      ticking = false;
      const line = 120;
      let active = targets[0];
      for (const target of targets) {
        if (target.getBoundingClientRect().top <= line) active = target;
        else break;
      }
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atBottom) active = targets[targets.length - 1];
      for (const link of tocLinks) {
        const isActive = link.hash.slice(1) === active.id;
        link.classList.toggle("is-active", isActive);
        if (isActive) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      }
    };
    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(update);
        }
      },
      { passive: true },
    );
    update();
  }

  // Close the phone table of contents after a jump.
  const tocMobile = document.querySelector(".toc-mobile");
  tocMobile?.addEventListener("click", (event) => {
    if (event.target.closest("a")) tocMobile.open = false;
  });

  // Search
  const dialog = document.getElementById("search-dialog");
  const input = document.getElementById("search-input");
  const list = document.getElementById("search-results");
  const status = document.getElementById("search-status");
  let index = null;
  let results = [];
  let selected = 0;
  let opener = null;

  const escapeHtml = (value) =>
    value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  async function loadIndex() {
    if (index) return index;
    const response = await fetch("/docs/search.json");
    index = (await response.json()).map((entry) => ({
      ...entry,
      lh: (entry.h || "").toLowerCase(),
      lt: entry.t.toLowerCase(),
      lx: entry.x.toLowerCase(),
    }));
    return index;
  }

  function highlight(text, terms) {
    let html = escapeHtml(text);
    for (const term of terms) {
      html = html.replace(new RegExp(`(${escapeRegExp(escapeHtml(term))})`, "gi"), "<mark>$1</mark>");
    }
    return html;
  }

  function snippet(text, terms) {
    const lower = text.toLowerCase();
    const at = Math.min(...terms.map((term) => lower.indexOf(term)).filter((position) => position >= 0));
    if (!Number.isFinite(at) || at < 60) return text.slice(0, 180);
    const start = text.lastIndexOf(" ", at - 40);
    return `… ${text.slice(start + 1, start + 181)}`;
  }

  function search(query) {
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length || !index) return [];
    const scored = [];
    for (const entry of index) {
      let score = 0;
      let matchedAll = true;
      for (const term of terms) {
        const inTitle = entry.lt.includes(term);
        const inHeading = entry.lh.includes(term);
        const inText = entry.lx.includes(term);
        if (!inTitle && !inHeading && !inText) {
          matchedAll = false;
          break;
        }
        score += (inTitle ? 6 : 0) + (inHeading ? 8 : 0) + (inText ? 1 : 0);
        if (entry.lt.startsWith(term) || entry.lh.startsWith(term)) score += 3;
      }
      if (!matchedAll) continue;
      if (!entry.h) score += 2;
      if (entry.lh === query.toLowerCase() || entry.lt === query.toLowerCase()) score += 10;
      scored.push({ entry, score });
    }
    scored.sort((a, b) => b.score - a.score);
    // At most three hits per page, so one page cannot fill the list.
    const perPage = new Map();
    return scored
      .filter(({ entry }) => {
        const count = perPage.get(entry.t) ?? 0;
        perPage.set(entry.t, count + 1);
        return count < 3;
      })
      .slice(0, 12)
      .map(({ entry }) => ({ entry, terms }));
  }

  function render() {
    const query = input.value.trim();
    results = search(query);
    selected = 0;
    list.innerHTML = results
      .map(({ entry, terms }, position) => {
        const path = entry.h ? `${entry.s} › ${entry.t}` : entry.s;
        return `<li role="option" id="result-${position}" aria-selected="${position === 0}"><a href="${entry.u}" tabindex="-1">
          <span class="result-path">${escapeHtml(path)}</span>
          <span class="result-title">${highlight(entry.h || entry.t, terms)}</span>
          <span class="result-text">${highlight(snippet(entry.x, terms), terms)}</span>
        </a></li>`;
      })
      .join("");
    input.setAttribute("aria-expanded", String(results.length > 0));
    if (results.length) input.setAttribute("aria-activedescendant", "result-0");
    else input.removeAttribute("aria-activedescendant");
    status.textContent = !query
      ? "Search guides, the agent API and self-hosting."
      : results.length
        ? ""
        : `No results for “${query}”.`;
  }

  function select(position) {
    const items = [...list.children];
    if (!items.length) return;
    selected = (position + items.length) % items.length;
    items.forEach((item, i) => item.setAttribute("aria-selected", String(i === selected)));
    input.setAttribute("aria-activedescendant", `result-${selected}`);
    items[selected].scrollIntoView({ block: "nearest" });
  }

  async function openSearch(trigger) {
    if (!dialog || dialog.open) return;
    opener = trigger || document.activeElement;
    setSidebar(false);
    dialog.showModal();
    input.select();
    render();
    try {
      await loadIndex();
      render();
    } catch (error) {
      status.textContent = "Search could not load. Check your connection and try again.";
    }
  }

  function closeSearch() {
    if (dialog?.open) dialog.close();
  }

  if (dialog) {
    for (const button of document.querySelectorAll("[data-search-open]")) {
      button.addEventListener("click", () => openSearch(button));
    }
    dialog.querySelector("[data-search-close]").addEventListener("click", closeSearch);
    dialog.addEventListener("close", () => {
      if (opener && typeof opener.focus === "function") opener.focus();
    });
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) closeSearch();
    });
    input.addEventListener("input", render);
    input.addEventListener("keydown", (event) => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        select(selected + 1);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        select(selected - 1);
      } else if (event.key === "Enter") {
        const link = list.children[selected]?.querySelector("a");
        if (link) {
          event.preventDefault();
          closeSearch();
          window.location.href = link.href;
        }
      }
    });
    list.addEventListener("click", (event) => {
      if (event.target.closest("a")) closeSearch();
    });
    document.addEventListener("keydown", (event) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName) || event.target.isContentEditable;
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (dialog.open) closeSearch();
        else openSearch();
      } else if (event.key === "/" && !typing && !dialog.open) {
        event.preventDefault();
        openSearch();
      }
    });
  }
})();
