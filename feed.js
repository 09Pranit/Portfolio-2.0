"use strict";
// Studio uses GitHub's own sign-in. An open issue from this account is the durable record.
// Usernames can change, so the numeric account ID is the authority.
const ProjectFeed = (() => {
  const ownerId = 262949483,
    owner = "09Pranit",
    repo = owner + "/Portfolio-2.0";
  const prefix = "[Portfolio] ",
    origin = "https://github.com/" + repo,
    key = "pk:project-log:1";
  const clean = (s, n = 180) =>
    typeof s === "string"
      ? s
          .replace(/[\x00-\x1F\x7F\u202A-\u202E\u2066-\u2069]/g, " ")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, n)
      : "";
  function url(value, githubOnly = false) {
    let input = clean(value, 420);
    if (!input) return "";
    if (!/^[a-z][a-z\d+.-]*:/i.test(input)) input = "https://" + input;
    try {
      const u = new URL(input);
      if (
        u.protocol !== "https:" ||
        u.username ||
        u.password ||
        !u.hostname.includes(".") ||
        /[\\<>"]/.test(input)
      )
        return "";
      if (githubOnly) {
        if (!["github.com", "www.github.com"].includes(u.hostname) || u.port) return "";
        const pair = u.pathname.match(/^\/([a-z0-9-]+)\/([a-z0-9_.-]+)(?:\/.*)?$/i);
        if (!pair) return "";
        return "https://github.com/" + pair[1] + "/" + pair[2].replace(/\.git$/, "");
      }
      return u.href;
    } catch {
      return "";
    }
  }
  function normalize(data) {
    if (!data || typeof data !== "object") return null;
    const title = clean(data.title, 65),
      github = url(data.github, true),
      live = url(data.live);
    if (!title || (!github && !live)) return null;
    return { title, live, github, summary: clean(data.summary, 220), tags: clean(data.tags, 115) };
  }
  function publishUrl(record) {
    const p = normalize(record);
    if (!p) throw Error("Enter a project name and link.");
    const params = new URLSearchParams({
      title: prefix + p.title,
      body: [
        "Portfolio project",
        "",
        "Website: " + p.live,
        "GitHub: " + p.github,
        "Description: " + p.summary,
        "Stack: " + p.tags,
        "",
        "<!-- portfolio-project-v1 -->",
      ].join("\n"),
    });
    return origin + "/issues/new?" + params;
  }
  function parseIssue(issue) {
    if (
      issue?.user?.id !== ownerId ||
      issue.pull_request ||
      issue.state !== "open" ||
      !Number.isSafeInteger(issue.number)
    )
      return null;
    const body = issue.body || "";
    if (!issue.title?.startsWith(prefix) || !body.includes("<!-- portfolio-project-v1 -->")) return null;
    const lines = body.split(/\r?\n/);
    const get = (name) =>
      lines
        .find((s) => s.startsWith(name + ":"))
        ?.slice(name.length + 1)
        .trim() || "";
    const data = normalize({
      title: issue.title.slice(prefix.length),
      github: get("GitHub"),
      live: get("Website"),
      summary: get("Description"),
      tags: get("Stack"),
    });
    return data && { ...data, id: "log-" + issue.number, edit: origin + "/issues/" + issue.number };
  }
  async function list() {
    const result = [];
    for (let page = 1; page <= 10; page++) {
      const endpoint =
        "https://api.github.com/repos/" +
        repo +
        "/issues?creator=" +
        owner +
        "&state=open&sort=created&direction=desc&per_page=100&page=" +
        page;
      const response = await fetch(endpoint, {
        cache: "no-store",
        credentials: "omit",
        referrerPolicy: "no-referrer",
        signal: AbortSignal.timeout(8500),
      });
      if (!response.ok) throw Error("Cannot load the GitHub project list right now.");
      const items = await response.json();
      for (const issue of items) {
        const item = parseIssue(issue);
        if (item) result.push(item);
      }
      if (items.length < 100) break;
    }
    try {
      const json = JSON.stringify(result);
      if (localStorage.getItem(key) !== json) localStorage.setItem(key, json);
    } catch {}
    return result;
  }
  function cached() {
    try {
      return JSON.parse(localStorage.getItem(key) || "[]")
        .map((p) => {
          const item = normalize(p);
          return item && /^log-\d+$/.test(p.id)
            ? { ...item, id: p.id, edit: origin + "/issues/" + p.id.slice(4) }
            : null;
        })
        .filter(Boolean);
    } catch {
      return [];
    }
  }
  return { key, owner, origin, normalize, url, parseIssue, publishUrl, cached, list };
})();
if (typeof module !== "undefined") module.exports = ProjectFeed;
