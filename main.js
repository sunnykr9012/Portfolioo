/* Sunny Kumar portfolio — local scripts and assets. */
(() => {
  "use strict";
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const data = window.PORTFOLIO || { projects: [], notes: [] };
  const escape = (value) =>
    String(value).replace(
      /[&<>"']/g,
      (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char],
    );
  const arrow = "";
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const detailDialog = $("#detail-dialog");
  const commandDialog = $("#command-dialog");
  let toastTimer;

  function notify(message) {
    const toast = $(".toast");
    if (!toast) return;
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add("visible");
    toastTimer = setTimeout(() => toast.classList.remove("visible"), 3200);
  }

  async function copyText(value, successMessage) {
    // file:// and older browsers may not expose the Clipboard API.
    // The fallback is only called by the visitor's explicit copy action.
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(value);
      notify(successMessage);
      return true;
    } catch {
      const field = document.createElement("textarea");
      const previous = document.activeElement;
      field.value = value;
      field.setAttribute("readonly", "");
      field.setAttribute("aria-label", "Text to copy");
      Object.assign(field.style, { position: "fixed", top: "0", left: "-9999px" });
      document.body.append(field);
      field.select();
      let copied = false;
      try {
        copied = document.execCommand("copy");
      } catch {
        /* Manual copy stays available. */
      }
      field.remove();
      previous?.focus({ preventScroll: true });
      notify(copied ? successMessage : "Copy unavailable. Please select and copy the text directly.");
      return copied;
    }
  }

  // Theme persists across all six pages; storage failures are non-fatal.
  const themeButton = $(".theme-toggle");
  function setTheme(theme) {
    document.documentElement.dataset.theme = theme;
    themeButton?.setAttribute("aria-label", `Switch to ${theme === "dark" ? "light" : "dark"} theme`);
    $('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#060911" : "#f6f9ff");
    try {
      localStorage.setItem("sunny-portfolio-theme", theme);
    } catch {
      /* Optional preference. */
    }
  }
  setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
  themeButton?.addEventListener("click", () =>
    setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"),
  );
  $$("[data-year]").forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });

  // Mobile navigation: keyboard focus, Escape, and viewport changes are handled.
  const menuButton = $(".menu-toggle");
  const mobileMenu = $("#mobile-nav");
  function setMenu(open, restoreFocus = true) {
    if (!menuButton || !mobileMenu) return;
    mobileMenu.hidden = !open;
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    document.body.classList.toggle("menu-open", open);
    if (open) $("a", mobileMenu)?.focus();
    else if (restoreFocus) menuButton.focus({ preventScroll: true });
  }
  menuButton?.addEventListener("click", () => setMenu(mobileMenu.hidden));
  $$("a", mobileMenu || document.createElement("div")).forEach((link) =>
    link.addEventListener("click", () => setMenu(false, false)),
  );
  const mobileBreakpoint = window.matchMedia("(max-width: 720px)");
  mobileBreakpoint.addEventListener("change", (e) => {
    if (!e.matches) setMenu(false, false);
  });
  document.addEventListener("click", (event) => {
    if (mobileMenu && !mobileMenu.hidden && !event.target.closest(".site-header")) setMenu(false, false);
  });
  document.addEventListener("keydown", (event) => {
    if (!mobileMenu || mobileMenu.hidden) return;
    if (event.key === "Escape") {
      event.preventDefault();
      setMenu(false);
    }
    if (event.key === "Tab") {
      const links = $$("a", mobileMenu);
      const first = menuButton;
      const last = links[links.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  // The build lab uses actual tabs, including arrow/Home/End keyboard navigation.
  const labTabs = $$("[data-lab]");
  const filenames = { ui: "the-interface.tsx", data: "find-the-signal.py", api: "connect-the-dots.js" };
  function selectLab(tab, focus = false) {
    const kind = tab.dataset.lab;
    labTabs.forEach((item) => {
      const active = item === tab;
      item.setAttribute("aria-selected", String(active));
      item.tabIndex = active ? 0 : -1;
      const panel = document.getElementById(item.getAttribute("aria-controls"));
      if (panel) panel.hidden = !active;
    });
    if ($("#lab-filename")) $("#lab-filename").textContent = filenames[kind];
    if (focus) tab.focus();
  }
  labTabs.forEach((tab, index) => {
    tab.addEventListener("click", () => selectLab(tab));
    tab.addEventListener("keydown", (event) => {
      let next = index;
      if (event.key === "ArrowRight") next = (index + 1) % labTabs.length;
      else if (event.key === "ArrowLeft") next = (index - 1 + labTabs.length) % labTabs.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = labTabs.length - 1;
      else return;
      event.preventDefault();
      selectLab(labTabs[next], true);
    });
  });

  // Category and keyword filters combine, with a real empty state and reset.
  const projectSearch = $("#project-search");
  const projectCards = $$(".project-card[data-category]");
  const filters = $$("[data-filter]");
  let category = "all";
  function filterProjects() {
    const terms = (projectSearch?.value || "").trim().toLowerCase().split(/\s+/).filter(Boolean);
    let count = 0;
    projectCards.forEach((card) => {
      const visible =
        (category === "all" || card.dataset.category.split(" ").includes(category)) &&
        terms.every((term) => card.dataset.search.toLowerCase().includes(term));
      card.hidden = !visible;
      // A newly shown card must not remain hidden by a stale reveal state.
      if (visible) {
        card.classList.add("is-visible");
        count++;
      }
    });
    if ($("#project-count"))
      $("#project-count").textContent = `${count} ${count === 1 ? "project" : "projects"}`;
    if ($("#empty-projects")) $("#empty-projects").hidden = count !== 0;
    filters.forEach((button) =>
      button.setAttribute("aria-pressed", String(button.dataset.filter === category)),
    );
  }
  filters.forEach((button) =>
    button.addEventListener("click", () => {
      category = button.dataset.filter;
      filterProjects();
    }),
  );
  projectSearch?.addEventListener("input", filterProjects);
  $("#reset-projects")?.addEventListener("click", () => {
    category = "all";
    if (projectSearch) projectSearch.value = "";
    filterProjects();
    filters[0]?.focus();
  });

  // Native dialogs provide focus trapping and Escape support.
  const dialogOpeners = new WeakMap();
  function lockDialogs() {
    document.body.classList.toggle("dialog-open", $$("dialog[open]").length > 0);
  }
  function showDialog(dialog) {
    if (!dialog || typeof dialog.showModal !== "function") return false;
    if (!dialog.open) {
      dialogOpeners.set(dialog, document.activeElement);
      setMenu(false, false);
      dialog.showModal();
    }
    lockDialogs();
    return true;
  }
  function clearDetailHash() {
    try {
      history.replaceState(null, "", location.pathname + location.search);
    } catch {
      /* Local file history can be restricted. */
    }
  }
  let activeDetail = null;
  let pushedDetail = null;
  let suppressHistory = false;
  [detailDialog, commandDialog].filter(Boolean).forEach((dialog) => {
    dialog.addEventListener("click", (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      )
        dialog.close();
    });
    dialog.addEventListener("close", () => {
      lockDialogs();
      const opener = dialogOpeners.get(dialog);
      if (!$$("dialog[open]").length && opener?.isConnected && !opener.closest("[hidden]"))
        opener.focus({ preventScroll: true });
    });
  });
  $(".dialog-close")?.addEventListener("click", () => detailDialog.close());
  detailDialog?.addEventListener("close", () => {
    if (suppressHistory) {
      suppressHistory = false;
      activeDetail = null;
      return;
    }
    const shouldGoBack =
      activeDetail && pushedDetail === activeDetail && history.state?.portfolioDialog === activeDetail;
    activeDetail = null;
    pushedDetail = null;
    if (shouldGoBack) history.back();
    else if (findDetail(location.hash.slice(1))) clearDetailHash();
  });

  function findDetail(id) {
    const project = data.projects.find((item) => item.id === id);
    if (project) return { kind: "project", item: project };
    const note = data.notes.find((item) => item.id === id);
    return note ? { kind: "note", item: note } : null;
  }
  // All data in this demo is fictional and is reset whenever the case study opens.
  function mountCorrespondenceDemo(host) {
    const examples = [
      ["Human Resources", "Confirm the induction schedule"],
      ["Finance & Accounts", "Check the invoice approval date"],
      ["Administration", "Confirm the meeting room booking"],
      ["Information Technology", "Review the software access request"],
      ["Sales", "Update the proposal timeline"],
      ["Marketing", "Review the campaign artwork"],
      ["Operations", "Share the weekly activity report"],
      ["Customer Support", "Confirm the support ticket status"],
      ["Business Development", "Confirm a partner meeting"],
      ["Procurement", "Compare supplier quotations"],
      ["Logistics & Supply Chain", "Share the dispatch date"],
      ["Inventory Management", "Verify the stock count"],
      ["Quality Assurance", "Review the inspection checklist"],
    ];
    const rows = examples.map(([department, message], i) => ({
      department,
      message,
      channel: i % 2 === 0 ? "Email" : "Message",
      answered: false,
    }));
    host.innerHTML = `
      <div class="cdd-head"><h3>Dashboard demo</h3><button type="button" class="cdd-reset">Reset demo</button></div>
      <p class="cdd-caption">Sample data only. Changes stay in this preview. No emails are sent.</p>
      <label for="cdd-dept">Department</label>
      <select id="cdd-dept"><option value="">All departments</option>
        ${rows.map((row, i) => `<option value="${i}">${escape(row.department)}</option>`).join("")}
      </select>
      <div class="cdd-metrics" role="status" aria-live="polite"></div>
      <div class="cdd-meter" aria-hidden="true"><span></span></div>
      <div class="cdd-head"><h4>Pending queries</h4><button class="cdd-preview" type="button" aria-controls="cdd-mail" aria-expanded="false">Preview reminder</button></div>
      <div id="cdd-mail" hidden></div>
      <div class="cdd-list"></div>`;
    const selector = $("#cdd-dept", host);
    const list = $(".cdd-list", host);
    const mail = $("#cdd-mail", host);
    const preview = $(".cdd-preview", host);
    function draw() {
      const selected = rows.filter((row, i) => selector.value === "" || i === Number(selector.value));
      const pending = selected.filter((r) => !r.answered);
      // Each department starts with three completed items and one open query.
      const total = selected.length * 4,
        completed = total - pending.length;
      $(".cdd-metrics", host).innerHTML = [
        ["Total", total],
        ["Completed", completed],
        ["Pending", pending.length],
      ]
        .map(([label, n]) => `<div>${label}<strong>${n}</strong></div>`)
        .join("");
      $(".cdd-meter span", host).style.width = (100 * completed) / total + "%";
      list.innerHTML = pending.length
        ? pending
            .map(
              (r) =>
                `<div class="cdd-row"><div><b>${escape(r.department)}</b><span>${r.channel} · ${escape(r.message)}</span></div><button type="button" data-answer="${rows.indexOf(r)}" aria-label="Mark ${escape(r.department)} query answered">Mark answered</button></div>`,
            )
            .join("")
        : '<p class="cdd-complete">All queries in this view have a response.</p>';
      preview.disabled = !pending.length;
      if (!pending.length) mail.hidden = true;
      preview.setAttribute("aria-expanded", String(!mail.hidden));
      preview.textContent = mail.hidden ? "Preview reminder" : "Hide reminder";
      mail.innerHTML = mail.hidden
        ? ""
        : `<b>Reminder preview · ${pending.length} ${pending.length === 1 ? "query" : "queries"}</b><p>Hi team, please update the response column for the following ${pending.length === 1 ? "request" : "requests"}.</p><ul>${pending.map((r) => `<li>${escape(r.department)} — ${escape(r.message)}</li>`).join("")}</ul>`;
    }
    selector.addEventListener("change", () => {
      mail.hidden = true;
      draw();
    });
    preview.addEventListener("click", () => {
      mail.hidden = !mail.hidden;
      draw();
    });
    $(".cdd-reset", host).addEventListener("click", () => {
      selector.value = "";
      mail.hidden = true;
      rows.forEach((r) => (r.answered = false));
      draw();
    });
    list.addEventListener("click", (event) => {
      const button = event.target.closest("[data-answer]");
      if (!button) return;
      const index = $$("[data-answer]", list).indexOf(button);
      rows[Number(button.dataset.answer)].answered = true;
      draw();
      const next = $$("[data-answer]", list);
      (next[index] || next.at(-1) || selector).focus({ preventScroll: true });
    });
    draw();
  }

  function projectHTML(project) {
    const liveLink =
      project.url && /^https:\/\//i.test(project.url)
        ? `<a class="button button-primary" href="${escape(project.url)}" target="_blank" rel="noopener noreferrer">Open live project ${arrow}</a>`
        : "";
    return `<header class="detail-header"><p class="eyebrow">PROJECT / ${escape(project.kind)}</p><h2 id="detail-title" tabindex="-1">${escape(project.title)}</h2><p>${escape(project.summary)}</p><dl class="detail-meta"><div><dt>My role</dt><dd>${escape(project.role)}</dd></div><div><dt>Project stage</dt><dd>${escape(project.stage)}</dd></div></dl></header><div class="detail-content"><section><h3>The problem</h3><p>${escape(project.challenge)}</p></section><section><h3>The approach</h3><p>${escape(project.approach)}</p></section><section><h3>Inside the project</h3><ul>${project.features.map((feature) => `<li>${escape(feature)}</li>`).join("")}</ul></section><section><h3>Tools & focus</h3><p>${escape(project.details)}</p></section><section><h3>Where it stands</h3><p>${escape(project.outcome)}</p></section><div class="detail-actions">${liveLink}<a class="text-link" href="Contact.html">Discuss this work ${arrow}</a></div><p class="detail-note">${escape(project.note)}</p></div>`;
  }
  function noteHTML(note) {
    return `<header class="detail-header"><p class="eyebrow">${escape(note.category)} / ${escape(note.time)} READ</p><h2 id="detail-title" tabindex="-1">${escape(note.title)}</h2><p>${escape(note.intro)}</p></header><div class="detail-content">${note.paragraphs.map(([heading, text]) => `<section><h3>${escape(heading)}</h3><p>${escape(text)}</p></section>`).join("")}<div class="detail-actions"><a class="text-link" href="Contact.html">Let’s talk about it ${arrow}</a></div></div>`;
  }
  function openDetail(id, addHistory = true) {
    const found = findDetail(id);
    if (!found || !detailDialog || typeof detailDialog.showModal !== "function") return false;
    $("#detail-body").innerHTML = found.kind === "project" ? projectHTML(found.item) : noteHTML(found.item);
    if (id === "correspondence-dashboard") {
      const demo = document.createElement("section");
      demo.className = "cdd-demo";
      demo.setAttribute("aria-label", "Interactive dashboard with sample data");
      $(".detail-content", detailDialog).prepend(demo);
      mountCorrespondenceDemo(demo);
    }
    activeDetail = id;
    if (addHistory && location.hash !== `#${id}`) {
      try {
        history.pushState({ portfolioDialog: id }, "", `#${id}`);
        pushedDetail = id;
      } catch {
        /* The dialog also works without history on file://. */
      }
    }
    showDialog(detailDialog);
    detailDialog.scrollTop = 0;
    $("#detail-title").focus({ preventScroll: true });
    return true;
  }
  document.addEventListener("click", (event) => {
    const link = event.target.closest("[data-project], [data-note]");
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    if (openDetail(link.dataset.project || link.dataset.note)) event.preventDefault();
  });
  function syncHash() {
    let id;
    try {
      id = decodeURIComponent(location.hash.slice(1));
    } catch {
      return;
    }
    if (findDetail(id)) {
      if (activeDetail !== id || !detailDialog?.open) openDetail(id, false);
    } else if (detailDialog?.open) {
      suppressHistory = true;
      detailDialog.close();
    }
  }
  window.addEventListener("popstate", syncHash);
  window.addEventListener("hashchange", syncHash);
  syncHash();

  // Ctrl/Cmd+K quick navigation. Search pages, projects, and skills.
  const commandInput = $("#command-input");
  const commandResults = $("#command-results");
  const commands = [
    { label: "Home", category: "Page", url: "index.html", keywords: "sunny portfolio start" },
    { label: "Selected work", category: "Page", url: "projects.html", keywords: "projects archive" },
    { label: "About Sunny", category: "Page", url: "about.html", keywords: "experience career journey" },
    {
      label: "Expertise & skills",
      category: "Page",
      url: "Service.html",
      keywords: "react node python sql cloud aws services",
    },
    { label: "Notes & perspectives", category: "Page", url: "Blog.html", keywords: "blog writing articles" },
    {
      label: "Start a conversation",
      category: "Contact",
      url: "Contact.html",
      keywords: "email phone hire connect",
    },
    ...data.projects.map((project) => ({
      label: project.title,
      category: "Project",
      id: project.id,
      keywords: project.tech.join(" ") + " " + project.kind,
    })),
  ];
  let matchingCommands = commands;
  let selectedCommand = 0;
  function renderCommands() {
    if (!commandResults) return;
    const query = (commandInput?.value || "").trim().toLowerCase();
    matchingCommands = commands.filter((command) =>
      `${command.label} ${command.keywords}`.toLowerCase().includes(query),
    );
    selectedCommand = 0;
    commandResults.innerHTML = matchingCommands.length
      ? matchingCommands
          .map(
            (command, index) =>
              `<button class="command-result ${index === 0 ? "active" : ""}" data-command="${index}">${escape(command.label)}<span>${escape(command.category)}</span></button>`,
          )
          .join("")
      : '<p class="command-empty" role="status">No matches. Try “projects”, “React”, or “contact”.</p>';
  }
  function openCommands() {
    if (detailDialog?.open) return;
    if (showDialog(commandDialog)) {
      commandInput.value = "";
      renderCommands();
      commandInput.focus();
    }
  }
  function activateCommand(index) {
    const command = matchingCommands[index];
    if (!command) return;
    commandDialog.close();
    if (command.url) location.href = command.url;
    else {
      // Wait for the previous dialog's close/focus event before opening another.
      requestAnimationFrame(() => openDetail(command.id));
    }
  }
  $(".command-trigger")?.addEventListener("click", openCommands);
  $(".command-close")?.addEventListener("click", () => commandDialog.close());
  commandInput?.addEventListener("input", renderCommands);
  commandResults?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-command]");
    if (button) activateCommand(Number(button.dataset.command));
  });
  commandDialog?.addEventListener("keydown", (event) => {
    if (!["ArrowDown", "ArrowUp", "Enter"].includes(event.key) || !matchingCommands.length) return;
    if (event.key === "Enter") {
      if (event.target === commandInput) {
        event.preventDefault();
        activateCommand(selectedCommand);
      }
      return;
    }
    event.preventDefault();
    selectedCommand =
      (selectedCommand + (event.key === "ArrowDown" ? 1 : -1) + matchingCommands.length) %
      matchingCommands.length;
    $$(".command-result", commandResults).forEach((button, index) => {
      button.classList.toggle("active", index === selectedCommand);
      if (index === selectedCommand) {
        button.focus({ preventScroll: true });
        button.scrollIntoView({ block: "nearest" });
      }
    });
  });
  document.addEventListener("keydown", (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      if (commandDialog?.open) commandDialog.close();
      else openCommands();
    }
  });

  // Contact details never leave this page until the visitor opens their mail app.
  const form = $("#contact-form");
  const draft = $("#email-draft");
  const messageInput = $("#message");
  let composedEmail = "";
  messageInput?.addEventListener("input", () => {
    $("#message-count").textContent = `${messageInput.value.length} / 2000`;
    messageInput.setCustomValidity("");
  });
  $("#name")?.addEventListener("input", (event) => event.target.setCustomValidity(""));
  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    const nameInput = $("#name");
    nameInput.setCustomValidity(nameInput.value.trim() ? "" : "Please enter your name.");
    messageInput.setCustomValidity(
      messageInput.value.trim().length >= 10
        ? ""
        : "Please add a little more detail (at least 10 characters).",
    );
    if (!form.reportValidity()) return;
    const name = nameInput.value.trim().replace(/[\r\n]/g, " ");
    const email = $("#email").value.trim();
    const interest = $("#interest").value;
    const company = $("#company").value.trim();
    const subject = `${interest} — ${name}`;
    const body = `Hi Sunny,\n\n${messageInput.value.trim()}\n\nBest,\n${name}${company ? "\n" + company : ""}\n${email}`;
    $("#draft-subject").textContent = subject;
    $("#draft-body").textContent = body;
    $("#open-email").href =
      `mailto:sunnykr9012@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    $("#gmail").href =
      "https://mail.google.com/mail/?" +
      new URLSearchParams({ view: "cm", fs: "1", to: "sunnykr9012@gmail.com", su: subject, body });
    composedEmail = `To: sunnykr9012@gmail.com\nSubject: ${subject}\n\n${body}`;
    form.hidden = true;
    draft.hidden = false;
    $("#draft-title").focus({ preventScroll: true });
    draft.scrollIntoView({ behavior: reducedMotion.matches ? "auto" : "smooth", block: "center" });
  });
  $("#edit-draft")?.addEventListener("click", () => {
    draft.hidden = true;
    form.hidden = false;
    $("#message").focus({ preventScroll: true });
  });
  $("#copy-draft")?.addEventListener("click", () => copyText(composedEmail, "Email draft copied."));
  $$(".copy-email").forEach((button) =>
    button.addEventListener("click", () => copyText("sunnykr9012@gmail.com", "Email address copied.")),
  );

  const clock = $(".local-time");
  if (clock) {
    const fmt = new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
    function updateClock() {
      clock.textContent = fmt.format(new Date()) + " IST";
    }
    updateClock();
    setInterval(updateClock, 10000);
  }
  // Progressive motion: no content depends on an animation to be readable.
  const revealElements = $$(".reveal");
  if ("IntersectionObserver" in window && !reducedMotion.matches) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px 30px 0px" },
    );
    revealElements.forEach((element) => {
      element.classList.add("is-ready");
      observer.observe(element);
    });
    // Fail visible if rendering or an embedded preview suspends observations.
    setTimeout(() => revealElements.forEach((element) => element.classList.add("is-visible")), 1800);
    reducedMotion.addEventListener("change", (event) => {
      if (event.matches) {
        observer.disconnect();
        revealElements.forEach((element) => element.classList.add("is-visible"));
      }
    });
  }
  const progress = $(".scroll-progress");
  let ticking = false;
  function updateProgress() {
    const height = document.documentElement.scrollHeight - window.innerHeight;
    if (progress)
      progress.style.transform = `scaleX(${height > 0 ? Math.min(1, Math.max(0, window.scrollY / height)) : 0})`;
    ticking = false;
  }
  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        requestAnimationFrame(updateProgress);
        ticking = true;
      }
    },
    { passive: true },
  );
  window.addEventListener("resize", updateProgress, { passive: true });
  updateProgress();
})();

// Tilt only visual project covers. Native links, touch scrolling and focus remain unchanged.
for (const cover of document.querySelectorAll(".project-art,.story-poster,.note-graphic")) {
  cover.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = cover.getBoundingClientRect();
    const dx = (e.clientX - r.left) / r.width - 0.5,
      dy = (e.clientY - r.top) / r.height - 0.5;
    cover.style.transform = "perspective(950px) rotateY(" + dx * 9 + "deg) rotateX(" + -dy * 9 + "deg)";
  });
  cover.addEventListener("pointerleave", () => cover.style.removeProperty("transform"));
}

// Lightweight vector backdrops. A projected line drawing for each area, with no animation loop.
(() => {
  const page = document.body.dataset.page;
  const section = {
    "projects.html": "work",
    "about.html": "about",
    "Service.html": "skills",
    "Blog.html": "notes",
  }[page];
  const { sin, cos, PI } = Math;
  const turn = PI * 2;
  function illustration(type, id) {
    const hue = { work: "#43e8d6", about: "#62bfff", skills: "#9587ff", notes: "#ba96ff", footer: "#438cff" }[
      type
    ];
    const grad = "mesh-" + id;
    const paths = [];
    const xy = (x, y) => x.toFixed(1) + "," + y.toFixed(1);
    function trace(samples, fn, opacity = 0.65, weight = 1) {
      let line = "";
      for (let j = 0; j <= samples; j++) line += (j ? "L" : "M") + xy(...fn(j / samples));
      paths.push('<path d="' + line + '" opacity="' + opacity + '" stroke-width="' + weight + '"/>');
    }
    if (type === "work") {
      // A rising series of bevelled glass columns projected onto an isometric grid.
      for (let i = -5; i <= 5; i++) {
        trace(1, (t) => [300 + 37 * i + 182 * (2 * t - 1), 302 + 15 * i - 79 * (2 * t - 1)], 0.25);
        trace(1, (t) => [300 + 37 * i + 182 * (2 * t - 1), 302 - 15 * i + 79 * (2 * t - 1)], 0.25);
      }
      [75, 126, 98, 174, 222].forEach((h, i) => {
        const x = 128 + i * 86,
          y = 315 - i * 8;
        const ring = (a) => [xy(x - 34, a), xy(x, a + 16), xy(x + 34, a), xy(x, a - 16)];
        for (let j = 0; j <= 9; j++)
          paths.push(
            '<polygon points="' +
              ring(y - (h * j) / 9).join(" ") +
              '" opacity="' +
              (j === 9 ? 1 : 0.34) +
              '" fill="' +
              (j === 9 ? hue : "none") +
              '" fill-opacity=".32"/>',
          );
        for (let k = 0; k < 4; k++)
          paths.push('<path d="M' + ring(y)[k] + "L" + ring(y - h)[k] + '" stroke-width="1.8"/>');
        paths.push(
          '<polygon points="' +
            [ring(y - h)[0], ring(y - h)[1], ring(y)[1], ring(y)[0]].join(" ") +
            '" fill="#347bff" opacity=".23"/>',
        );
        if (i) {
          const prev = [75, 126, 98, 174][i - 1];
          trace(1, (t) => [x - 86 + 86 * t, (y + 8 - prev) * (1 - t) + (y - h) * t - 30], 1, 2.8);
        }
        paths.push('<circle cx="' + x + '" cy="' + (y - h - 30) + '" r="5" fill="' + hue + '"/>');
      });
    } else if (type === "about") {
      const orbit = (a, b) => {
        const X = 144 * cos(a) * cos(b),
          Y = 144 * sin(b),
          Z = 144 * sin(a) * cos(b);
        return [300 + 0.93 * X - 0.36 * Y, 202 + 0.36 * X + 0.93 * Y + 0.14 * Z];
      };
      for (let i = 0; i < 25; i++) trace(70, (t) => orbit((i * PI) / 25, turn * t), 0.53);
      for (let j = 1; j < 20; j++) trace(74, (t) => orbit(t * turn, (j / 20 - 0.5) * PI), 0.62);
      for (let i = 0; i < 3; i++)
        trace(
          96,
          (t) => [300 + 220 * cos(t * turn), 202 + 59 * sin(t * turn) + (i - 1) * 90 * cos(t * turn)],
          0.86,
          1.6,
        );
    } else if (type === "skills") {
      for (let k = 0; k < 68; k++) {
        const a = (k * turn) / 68;
        const R = 142 + 22 * cos(3 * a);
        trace(
          47,
          (t) => {
            const b = t * turn,
              r = R + 59 * cos(b);
            return [300 + r * cos(a), 202 + r * 0.64 * sin(a) + 46 * sin(b) + 36 * sin(3 * a)];
          },
          0.8,
          1.3,
        );
      }
    } else {
      for (let j = 0; j < 39; j++) {
        const q = j / 38 - 0.5;
        trace(
          90,
          (t) => [
            12 + 576 * t,
            202 +
              88 * sin(turn * t * 1.3 - 0.6) +
              q * (135 * cos(turn * t * 1.6) + 42) +
              15 * sin(4 * t + q * 5),
          ],
          0.7,
          1.1,
        );
      }
    }
    return (
      '<svg class="blueprint" aria-hidden="true" focusable="false" viewBox="0 0 600 408"><defs><linearGradient id="' +
      grad +
      '" x1="0" y1="0" x2="1" y2=".6"><stop stop-color="#3771ff"/><stop offset=".53" stop-color="' +
      hue +
      '"/><stop offset="1" stop-color="#4164ed"/></linearGradient></defs><g fill="none" stroke="url(#' +
      grad +
      ')" stroke-linejoin="round">' +
      paths.join("") +
      "</g></svg>"
    );
  }
  let serial = 0;
  function decorate(element, kind) {
    if (!element) return;
    element.classList.add("illustrated", "art-" + kind + "-bg");
    const art = document.createElement("div");
    art.className = "ambient";
    art.setAttribute("aria-hidden", "true");
    art.innerHTML = illustration(kind, serial++);
    if (kind === "footer") art.firstElementChild.setAttribute("preserveAspectRatio", "none");
    element.prepend(art);
  }
  decorate(document.querySelector(".page-intro"), section);
  for (const [selector, type] of [
    ["#work", "work"],
    [".about-band", "about"],
    ["#expertise", "skills"],
    [".notes-section", "notes"],
    [".base", "footer"],
    [".contact-info", "notes"],
  ]) {
    decorate(document.querySelector(selector), type);
  }
  if (matchMedia("(pointer:fine) and (prefers-reduced-motion:no-preference)").matches) {
    for (const host of document.querySelectorAll(".illustrated")) {
      const art = host.querySelector(".blueprint");
      host.addEventListener(
        "pointermove",
        (e) => {
          const r = host.getBoundingClientRect();
          const dx = (e.clientX - r.left) / r.width - 0.5,
            dy = (e.clientY - r.top) / r.height - 0.5;
          art.style.transform =
            "translate3d(" + dx * 22 + "px," + dy * 14 + "px,0) rotate(" + dx * 4 + "deg)";
        },
        { passive: true },
      );
      host.addEventListener("pointerleave", () => art.style.removeProperty("transform"));
    }
  }
})();
