import { API, PANEL_HEADERS, api, fmtTime, h, t } from '../main.js';
import { W } from '../registry.js';
import { every } from './helpers.js';
import { gameInitials } from './steam-library.js';

// ---------------------------------------------------------------- Jellyfin: now playing, continue watching, latest additions
// The agent reads the server set in Settings › General › Jellyfin, only while a widget on an enabled page shows it, so the
// widget reads /api/jellyfin: titles, progress, who plays on what, and poster ids. A poster is asked of the agent by such an
// id. The server's address and key never reach the phone, and the widget has no controls.

const ERRORS = { auth: 'auth', notJellyfin: 'notJellyfin', notLocal: 'notLocal', redirect: 'redirect', tls: 'tls',
  dns: 'network', refused: 'network', timeout: 'network', server: 'network' };
const jellyfinError = (kind) => t('w.jellyfin.err.' + (ERRORS[kind] || 'other'));

// the posters loaded so far, shared by every Jellyfin widget on the panel: id and tag (it changes with the picture) → object URL
const posters = new Map();
const MAX_POSTERS = 60, RETRY_MS = 60_000;

function posterUrl(item) {
  const key = JSON.stringify([item.poster, item.tag]);
  const kept = posters.get(key);
  if (kept && !(kept.failedAt && Date.now() - kept.failedAt > RETRY_MS)) {
    posters.delete(key); // the last one used goes to the end, the first one is dropped when there are too many
    posters.set(key, kept);
    return kept;
  }
  const entry = { url: null, failedAt: 0, ready: null };
  // fetch, not <img src>: only the panel's own requests carry its header, so a Custom HTML widget can't read the posters
  entry.ready = fetch(`${API}/jellyfin/poster?id=${encodeURIComponent(item.poster)}`, { cache: 'no-store', headers: { ...PANEL_HEADERS, 'X-PhoneBox-Timeout': '10000' } })
    .then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.blob(); })
    .then((blob) => { entry.url = URL.createObjectURL(blob); return entry.url; })
    .catch(() => { entry.failedAt = Date.now(); return null; });
  posters.set(key, entry);
  if (posters.size > MAX_POSTERS) {
    const [oldest, dropped] = posters.entries().next().value;
    posters.delete(oldest);
    dropped.ready.then((url) => { if (url) URL.revokeObjectURL(url); });
  }
  return entry;
}

/** A poster over the title's initials, which stay when there is no picture. */
function posterEl(item) {
  const box = h('div', 'jf-poster', h('span', 'jf-initials', gameInitials(item.title)));
  if (!item.poster) return box;
  const show = (url) => {
    if (!url) return;
    const img = h('img');
    img.alt = '';
    img.decoding = 'async';
    img.addEventListener('error', () => img.remove(), { once: true });
    img.src = url;
    box.append(img);
  };
  const entry = posterUrl(item);
  if (entry.url) show(entry.url); else entry.ready.then(show);
  return box;
}

const bar = (progress) => {
  const fill = h('i');
  fill.style.width = `${Math.max(0, Math.min(100, progress))}%`;
  return h('div', 'jf-bar', fill);
};

/** "S2 E5" as Jellyfin numbers it; a special or an unnumbered episode keeps what it has. */
const episodeCode = (item) => [item.season != null ? 'S' + item.season : '', item.episode != null ? 'E' + item.episode : ''].filter(Boolean).join(' ');

function playingRow(p) {
  const times = p.position == null ? '' : p.duration ? `${fmtTime(p.position * 1000)} / ${fmtTime(p.duration * 1000)}` : fmtTime(p.position * 1000);
  const row = h('div', 'jf-now', posterEl(p.item), h('div', 'jf-info',
    h('div', 'jf-title', p.item.title),
    h('div', 'jf-sub', [episodeCode(p.item), p.item.name, p.item.year].filter(Boolean).join(' · ')),
    h('div', 'jf-sub jf-who', [p.user, p.device].filter(Boolean).join(' · ')),
    h('div', 'jf-time', h('span', null, (p.paused ? '⏸ ' : '▶ ') + times))));
  if (p.item.progress != null) row.querySelector('.jf-time').prepend(bar(p.item.progress));
  return row;
}

function tile(item, sub) {
  const poster = posterEl(item);
  if (item.progress != null) poster.append(bar(item.progress));
  return h('div', 'jf-tile', poster, h('div', 'jf-name', item.title), h('div', 'jf-sub', sub));
}

const plainTile = (item) => tile(item, episodeCode(item) || (item.year ?? ''));
const nextTile = (item) => tile(item, [episodeCode(item), t('w.jellyfin.next')].filter(Boolean).join(' · '));

W.jellyfin = {
  needs: ['tick'],
  create(box, { o }) {
    const limit = Math.max(1, Math.min(12, Math.round(Number(o.limit)) || 8));
    let data = null, failed = false;
    const section = (title, list) => {
      const el = h('section', 'jf-section', h('div', 'w-title', title), h('div', list));
      el.hidden = true;
      return el;
    };
    const playing = section(t('w.nowPlaying'), 'jf-playing'), resume = section(t('w.jellyfin.resume'), 'jf-grid'), latest = section(t('w.jellyfin.latest'), 'jf-grid');
    const note = h('div', 'empty jf-note', t('w.loading'));
    const body = h('div', 'jf-body', playing, resume, latest, note);
    box.append(body);

    // each section is drawn again only when its own rows change, so the posters don't blink while the time moves
    const drawn = new Map();
    const fill = (el, items, make) => {
      const key = JSON.stringify(items);
      if (drawn.get(el) === key) return;
      drawn.set(el, key);
      el.hidden = !items.length;
      el.lastChild.replaceChildren(...items.map(make));
    };
    const render = () => {
      // a failed refresh never leaves the last rows up as if they were current
      const ok = !failed && data?.state === 'ok';
      const list = (name) => (ok && o[name] !== false && Array.isArray(data[name]) ? data[name] : []);
      const rows = { playing: list('playing'), resume: list('resume').slice(0, limit), latest: list('latest').slice(0, limit) };
      fill(playing, rows.playing, playingRow);
      fill(resume, rows.resume, (i) => (i.progress != null ? plainTile(i) : nextTile(i)));
      fill(latest, rows.latest, plainTile);
      const wantsUser = o.resume !== false || o.latest !== false;
      let text = '';
      if (failed) text = t('w.unavailable');
      else if (!data) text = t('w.loading');
      else if (data.state === 'off') text = t('w.jellyfin.turnOn');
      else if (data.state === 'setup') text = t('w.jellyfin.setup');
      else if (!ok) text = jellyfinError(data.errorKind);
      else if (wantsUser && data.userError) text = t(data.userError === 'none' ? 'w.jellyfin.noUser' : 'w.jellyfin.unknownUser');
      else if (!rows.playing.length && !rows.resume.length && !rows.latest.length) text = t(wantsUser ? 'w.jellyfin.nothing' : 'w.nothingPlaying');
      note.hidden = !text;
      if (note.textContent !== text) note.textContent = text;
    };
    // longer than the agent gives the server to answer (8 s), so its reason arrives instead of "unavailable"
    const load = () => api('/jellyfin', 'GET', 12_000).then((r) => { data = r; failed = false; }, () => { failed = true; return false; });
    const tick = every(10_000, async () => { const ok = await load(); render(); return ok; }, 10_000);
    return { update: tick };
  },
};
