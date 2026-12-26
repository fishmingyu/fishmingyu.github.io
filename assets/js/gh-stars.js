// Refresh GitHub star counts on project cards and pages. The build writes
// the count it knew (`stars:` in a project's front matter); this replaces it
// with the live number. Results are cached for an hour per browser session
// to stay well inside GitHub's unauthenticated rate limit.
(function () {
  const nodes = document.querySelectorAll("[data-gh-repo]");
  if (!nodes.length || !window.fetch) return;
  const repos = [...new Set([...nodes].map((n) => n.dataset.ghRepo).filter(Boolean))];
  const HOUR = 3600 * 1000;
  const paint = (repo, count) => {
    document.querySelectorAll(`[data-gh-repo="${repo}"] .gh-stars-count`).forEach((el) => {
      el.textContent = count.toLocaleString("en-US");
    });
  };
  repos.forEach((repo) => {
    const key = "gh-stars:" + repo;
    try {
      const hit = JSON.parse(sessionStorage.getItem(key) || "null");
      if (hit && Date.now() - hit.t < HOUR) { paint(repo, hit.n); return; }
    } catch (e) {}
    fetch("https://api.github.com/repos/" + repo, { headers: { Accept: "application/vnd.github+json" } })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d || typeof d.stargazers_count !== "number") return;
        paint(repo, d.stargazers_count);
        try { sessionStorage.setItem(key, JSON.stringify({ n: d.stargazers_count, t: Date.now() })); } catch (e) {}
      })
      .catch(() => {});
  });
})();
