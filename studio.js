"use strict";
(() => {
  const $ = (s) => document.querySelector(s);
  const { url, normalize, publishUrl, list, cached } = ProjectFeed;
  const form = $("#publisher"),
    source = $("#source"),
    site = $("#website"),
    title = $("#title"),
    tags = $("#tags"),
    summary = $("#summary"),
    status = $("#lookup"),
    result = $("#result");
  const set = (node, s) => (node.textContent = s);
  let mode = false,
    debounce,
    query = "",
    generation = 0,
    pending = null,
    lastRows = [],
    attempts = 0,
    watch;
  const auto = new Map();
  for (let i = 0; i < 34; i++) {
    const line = document.createElement("i");
    line.style.setProperty("--angle", i * 4.6 + "deg");
    $(".field-icon").append(line);
  }
  const autoFill = (input, s) => {
    if (!input.value || input.value === auto.get(input)) {
      input.value = (s || "").slice(0, input.maxLength);
      auto.set(input, input.value);
    }
  };
  function record() {
    const live = (mode ? site : source).value;
    const github = (mode ? source : site).value;
    return {
      title: title.value,
      summary: summary.value,
      tags: tags.value,
      live: url(live),
      github: url(github, true),
    };
  }
  function preview() {
    const p = record();
    set($("#preview-title"), p.title.trim() || "Project name");
    set($("#preview-info"), p.summary.trim() || p.live || p.github || "Your description will appear here.");
    const stack = $("#preview-tags"),
      links = $("#preview-links");
    stack.replaceChildren();
    links.replaceChildren();
    for (let t of p.tags
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)) {
      const node = document.createElement("span");
      node.textContent = t;
      stack.append(node);
    }
    for (let [name, href] of [
      ["Live project", p.live],
      ["GitHub", p.github],
    ]) {
      if (!href) continue;
      const a = document.createElement("a");
      a.textContent = name + " ↗";
      a.href = href;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      links.append(a);
    }
  }
  function input() {
    source.setCustomValidity("");
    site.setCustomValidity("");
    title.setCustomValidity("");
    const next = !!url(source.value, true);
    if (mode !== next) {
      site.value = "";
      auto.delete(site);
      mode = next;
      $("#additional").innerHTML =
        (mode ? "Live project link" : "GitHub repository") + " <small>optional</small>";
      site.placeholder = mode ? "https://my-project.vercel.app" : "https://github.com/…";
    }
    const repo = url((mode ? source : site).value, true);
    const key = repo || url(source.value);
    if (key !== query) {
      query = key;
      clearTimeout(debounce);
      const n = ++generation;
      set(status, "");
      for (const field of [title, tags, summary]) autoFill(field, "");
      if (mode) autoFill(site, "");
      if (repo) {
        const path = new URL(repo).pathname;
        autoFill(title, decodeURIComponent(path.split("/").pop()).replace(/[-_]+/g, " "));
        set(status, "Looking up the repository…");
        debounce = setTimeout(async () => {
          try {
            const r = await fetch("https://api.github.com/repos" + path, {
              credentials: "omit",
              referrerPolicy: "no-referrer",
              signal: AbortSignal.timeout(8000),
            });
            if (!r.ok) throw Error();
            const data = await r.json();
            if (n !== generation) return;
            autoFill(title, data.name.replace(/[-_]+/g, " "));
            autoFill(summary, data.description);
            if (mode) autoFill(site, url(data.homepage));
            autoFill(tags, [data.language, ...(data.topics || []).slice(0, 4)].filter(Boolean).join(", "));
            set(status, "Loaded " + data.full_name + ". You can edit every field.");
            preview();
          } catch {
            if (n === generation)
              set(
                status,
                "Couldn’t read this public repository. Check its URL or fill the details yourself.",
              );
          }
        }, 430);
      } else if (key) {
        const host = new URL(key).hostname.replace(/^www\./, "").split(".")[0];
        autoFill(title, host.charAt(0).toUpperCase() + host.slice(1).replace(/[-_]+/g, " "));
      }
    }
    preview();
  }
  form.addEventListener("input", input);
  form.addEventListener("reset", () => {
    clearTimeout(watch);
    pending = null;
    auto.clear();
    clearTimeout(debounce);
    generation++;
    query = "";
    status.textContent = result.textContent = "";
    $("#success").hidden = true;
    setTimeout(input, 0);
  });
  function refreshList(items) {
    lastRows = items;
    const entries = $("#entries");
    entries.replaceChildren();
    set(
      $("#list-status"),
      items.length ? "" : "No new entries yet. Your original seven projects stay in the portfolio.",
    );
    for (const item of items) {
      const row = document.createElement("div");
      row.className = "published";
      const name = document.createElement("b");
      set(name, item.title);
      const a = document.createElement("a");
      a.href = item.edit;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      set(a, "Manage on GitHub ↗");
      row.append(name, a);
      entries.append(row);
    }
    if (!pending) return;
    const match = items.find(
      (p) => p.title === pending.title && p.github === pending.github && p.live === pending.live,
    );
    if (match) {
      clearTimeout(watch);
      pending = null;
      set(result, "Published. Your project is now in the portfolio.");
      $("#success").href = "./#project-" + match.id;
      $("#success").hidden = false;
    }
  }
  let loading = false;
  async function reload() {
    if (loading) return;
    loading = true;
    try {
      refreshList(await list());
    } catch {
      set($("#list-status"), "GitHub is unavailable. Showing any saved entries. Try Refresh in a moment.");
    } finally {
      loading = false;
    }
  }
  async function check() {
    clearTimeout(watch);
    if (!pending || document.hidden) return;
    await reload();
    if (pending && attempts++ < 4) watch = setTimeout(check, 5500);
    else if (pending)
      set(result, "After selecting Create on GitHub, use Refresh below to confirm publication.");
  }
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = record();
    if (!(mode ? data.github : data.live))
      source.setCustomValidity("Enter a public HTTPS project or GitHub repository URL.");
    if (site.value.trim() && !(mode ? data.live : data.github))
      site.setCustomValidity(mode ? "Enter a public HTTPS URL." : "Enter a GitHub repository link.");
    if (!data.title.trim()) title.setCustomValidity("Enter a name.");
    if (!form.reportValidity()) return;
    const entry = normalize(data);
    const duplicate = lastRows.find(
      (p) => (entry.github && entry.github === p.github) || (entry.live && entry.live === p.live),
    );
    if (duplicate) {
      set(result, "Already published. Use Manage on GitHub below to change this entry.");
      return;
    }
    pending = entry;
    attempts = 0;
    $("#success").hidden = true;
    set(result, "Select Create on GitHub, then return here to see your entry. ");
    const a = document.createElement("a");
    a.href = publishUrl(entry);
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.textContent = "Open GitHub again ↗";
    result.append(a);
    a.click();
    clearTimeout(watch);
    watch = setTimeout(check, 7500);
  });
  $("#reload").addEventListener("click", reload);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && pending) check();
  });
  window.addEventListener("focus", () => {
    if (pending) check();
  });
  input();
  refreshList(cached());
  reload();
})();
