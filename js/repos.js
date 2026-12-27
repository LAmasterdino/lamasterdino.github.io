(() => {
  'use strict';
  const status = document.getElementById('github-status');
  const list = document.getElementById('github-repo-list');
  const owner = 'LAmasterdino';
  function safeUrl(value) {
    try {
      const url = new URL(value);
      return ['https:', 'http:'].includes(url.protocol) ? url.href : null;
    } catch { return null; }
  }
  function link(label, url, secondary = false) {
    const a = document.createElement('a');
    a.textContent = label;
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    if (secondary) a.className = 'secondary-link';
    return a;
  }
  function render(repo) {
    const card = document.createElement('article');
    card.className = 'repo-card';
    if (repo.language) {
      const meta = document.createElement('div');
      meta.className = 'repo-meta';
      const dot = document.createElement('span');
      dot.className = 'language-dot';
      dot.setAttribute('aria-hidden', 'true');
      meta.append(dot, document.createTextNode(repo.language));
      card.append(meta);
    }
    const title = document.createElement('h3');
    title.textContent = repo.name;
    const description = document.createElement('p');
    description.textContent = repo.description || 'Keine Beschreibung vorhanden.';
    const links = document.createElement('div');
    links.className = 'repo-links';
    const homepage = safeUrl(repo.homepage) || (repo.has_pages ? 'https://' + owner.toLowerCase() + '.github.io/' + encodeURIComponent(repo.name) + '/' : null);
    if (homepage) links.append(link('Webseite ↗', homepage));
    const repoUrl = safeUrl(repo.html_url);
    if (repoUrl) links.append(link('GitHub ↗', repoUrl, Boolean(homepage)));
    card.append(title, description, links);
    return card;
  }
  async function load() {
    status.textContent = 'Repositories werden geladen …';
    list.replaceChildren();
    try {
      const repos = [];
      for (let page = 1; ; page++) {
        const response = await fetch('https://api.github.com/users/' + owner + '/repos?per_page=100&page=' + page + '&sort=updated', {headers: {Accept: 'application/vnd.github+json'}});
        if (!response.ok) throw new Error('GitHub: ' + response.status);
        const batch = await response.json();
        if (!Array.isArray(batch)) throw new Error('Ungültige GitHub-Antwort');
        repos.push(...batch);
        if (batch.length < 100) break;
      }
      const visible = repos.filter(repo => !repo.fork && !repo.archived);
      status.textContent = visible.length + ' Repositories gefunden.';
      list.append(...visible.map(render));
    } catch (error) {
      console.error(error);
      status.textContent = 'Die GitHub-Liste konnte gerade nicht geladen werden. ';
      const retry = document.createElement('button');
      retry.type = 'button';
      retry.className = 'button secondary small';
      retry.textContent = 'Erneut versuchen';
      retry.addEventListener('click', load, {once: true});
      const profile = document.createElement('a');
      profile.href = 'https://github.com/' + owner + '?tab=repositories';
      profile.textContent = 'Auf GitHub ansehen';
      status.append(retry, document.createTextNode(' '), profile);
    }
  }
  load();
})();
