import { D, LOCALE, ago, h, t } from '../main.js';
import { W } from '../registry.js';
import { lines } from './helpers.js';

// ---------------------------------------------------------------- Hermes Office
// The agent reads Hermes' own stores (profile state and the kanban board) read-only while Settings › Hermes ›
// "Show the Hermes Office" is on, and puts the result in the "work" frame as `hermes`: null while the switch is
// off. Task titles travel only while the title switch is on; the counts always do. Nothing here writes anything.
// Layout adapts to the widget's width and height, and to the options below.

const STATUS_COLOR = { busy: '#4ade80', idle: '#fbbf24', offline: '#6b7280' };
const STATUS_KEY = { busy: 'w.hermes.working', idle: 'w.hermes.idle', offline: 'w.hermes.offlineAgent' };
const GLYPH = { blocked: '!', todo: '○', doing: '◌', in_progress: '◌', ready: '◇', review: '◇', done: '✓' };
const compact = (n) => n == null ? '—' : n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(1) + 'k' : String(n);
const cost = (c) => c == null || c === 0 ? '—' : '$' + c.toFixed(2);
const count = (n) => (n ?? 0).toLocaleString(LOCALE);

function wantedBoards(o, boards) {
  const wanted = (Array.isArray(o.boards) ? o.boards : (o.boards ? String(o.boards).split(/\n/) : []))
    .map((x) => String(x).trim().toLowerCase()).filter(Boolean);
  if (!wanted.length) return boards;
  const out = [];
  for (const b of boards) {
    const id = String(b.slug || '').toLowerCase();
    const nm = String(b.name || '').toLowerCase();
    if (wanted.some((w) => w === id || w === nm || id.includes(w))) out.push(b);
  }
  return out;
}

W['hermes-office'] = {
  needs: ['work', 'tick'],
  create(box, { o }) {
    const root = h('div', 'w-hermes-office');
    const head = h('div', 'w-head', h('span', 's-label', t('w.hermes.title')), h('span', 'w-sum'));
    const sum = head.querySelector('.w-sum');
    const body = h('div', 'hm-body');
    root.append(head, body);
    box.append(root);

    box.style.setProperty('--c', '#a78bfa');
    let frame = null;
    let lastKey = '';
    let list = null;
    let ageEls = [];

    const viewOf = (w, hg, hasAgents) => {
      if (o.view && o.view !== 'auto') return o.view;
      if (!hasAgents) return 'list';
      if (w < 400 || hg < 220) return 'list';
      return (w >= 640 && hg >= 340) ? 'office' : 'cards';
    };
    const wantsTitles = (frame) => {
      if (o.tasks === 'titles') return true;
      if (o.tasks === 'counts') return false;
      // auto
      return !!frame?.titles;
    };

    const agentCard = (a, view) => {
      const dot = h('span', 'hm-dot ' + a.status);
      const name = h('span', 'hm-name', a.name);
      const status = h('span', 'hm-status', t(STATUS_KEY[a.status] || 'w.hermes.offline'));
      const meta = h('span', 'hm-meta', compact(a.tokens) + ' ' + t('w.hermes.tokens'), ' · ', cost(a.cost));
      const extra = h('span', 'hm-extra', (a.sessions ? t('w.hermes.sessionsCount', { n: a.sessions }) : ''), a.model ? ' · ' + a.model : '');
      const tile = h('div', 'hm-agent ' + a.status + ' hm-' + view, dot, name, status, meta, extra);
      const age = h('span', 'hm-age', a.lastActive ? ago(a.lastActive) : '');
      tile.append(age);
      return tile;
    };

    const agentRow = (a) => {
      const dot = h('span', 'hm-dot ' + a.status);
      const age = h('span', 'hm-age', a.lastActive ? ago(a.lastActive) : '');
      return h('div', 'hm-row ' + a.status,
        dot,
        h('span', 'hm-row-name', a.name),
        h('span', 'hm-row-status', t(STATUS_KEY[a.status] || 'w.hermes.offline')),
        h('span', 'hm-row-meta', compact(a.tokens) + ' tok · ' + cost(a.cost) + (a.sessions ? ' · ' + a.sessions : '')),
        age);
    };

    const statusChip = (label, n, cls) => h('span', 'hm-chip ' + cls, h('b', null, count(n)), ' ' + label);

    const boardCard = (b, view, titles) => {
      const total = Object.values(b.counts || {}).reduce((a, c) => a + (c || 0), 0);
      const done = b.counts?.done || b.counts?.completed || 0;
      const todo = b.counts?.todo || b.counts?.open || 0;
      const blocked = b.counts?.blocked || 0;
      const head = h('div', 'hm-board-head',
        h('span', 'hm-board-name', (b.icon ? b.icon + ' ' : '') + (b.name || b.slug)),
        h('span', 'hm-board-progress', (total ? t('w.hermes.tasksDone', { done, total }) : '')));
      const bar = h('div', 'hm-bar');
      const segs = [
        { n: done, cls: 'done' }, { n: todo, cls: 'todo' }, { n: blocked, cls: 'blocked' },
      ];
      // any other statuses
      for (const [k, v] of Object.entries(b.counts || {})) {
        if (['done', 'completed', 'todo', 'open', 'blocked'].includes(k)) continue;
        segs.push({ n: v, cls: 'other' });
      }
      for (const s of segs) {
        if (!s.n) continue;
        const seg = h('i', s.cls);
        seg.style.width = (s.n / Math.max(1, total) * 100).toFixed(1) + '%';
        bar.append(seg);
      }
      const chips = h('div', 'hm-chips',
        statusChip(t('w.hermes.todo'), todo, 'todo'),
        statusChip(t('w.hermes.blocked'), blocked, 'blocked'),
        statusChip(t('w.hermes.done'), done, 'done'));
      const parts = [head, bar, chips];
      if (titles) {
        if (b.tasks && b.tasks.length) {
          const taskList = h('div', 'hm-tasks');
          for (const tk of b.tasks) {
            const title = tk.title || ('#' + tk.id);
            taskList.append(h('div', 'hm-task ' + (tk.status || 'todo'),
              h('span', 'hm-task-mark', GLYPH[tk.status] || '○'),
              h('span', 'hm-task-title', title),
              tk.assignee ? h('span', 'hm-task-who', tk.assignee) : null));
          }
          parts.push(taskList);
        } else {
          parts.push(h('div', 'hm-empty', t('w.hermes.noTasks')));
        }
      } else if (o.tasks === 'titles') {
        parts.push(h('div', 'hm-empty', t('w.hermes.titlesOff')));
      }
      return h('div', 'hm-board hm-' + view, ...parts);
    };

    const render = () => {
      const w = box.clientWidth || 0;
      const hg = box.clientHeight || 0;
      const f = D.work?.hermes || null;
      const hasFrame = D.work != null;
      const key = JSON.stringify([f, w, hg, o.show, o.view, o.tasks, o.rows, (o.boards || []).join(',')]);
      if (key === lastKey) return;
      lastKey = key;

      body.replaceChildren();
      ageEls = [];

      if (!hasFrame) { body.append(h('div', 'empty', t('w.loading'))); return; }
      if (!f) { body.append(h('div', 'empty', t('w.hermes.officeOff'))); return; }

      const agentsAll = f.agents || [];
      const boardsAll = wantedBoards(o, f.boards || []);
      const hasAgents = agentsAll.length > 0;
      const hasBoards = boardsAll.length > 0;
      const view = viewOf(w, hg, hasAgents);

      if (!hasAgents && !hasBoards) { body.append(h('div', 'empty', t('w.hermes.none'))); return; }

      // summary
      const busy = agentsAll.filter((a) => a.status === 'busy').length;
      sum.textContent = [
        f.online ? t('w.hermes.online') : t('w.hermes.offline'),
        t('w.hermes.agentsCount', { n: agentsAll.length }),
        busy ? t('w.hermes.busyCount', { n: busy }) : '',
      ].filter(Boolean).join(' · ');

      const showAgents = o.show !== 'kanban';
      const showKanban = o.show !== 'agents';

      // agent cap by rows
      let agentList = agentsAll;
      if (o.rows > 0 && showAgents) {
        let cols = 1;
        if (view === 'cards' || view === 'office') cols = Math.max(1, Math.floor((w - 24) / (view === 'office' ? 86 : 170)));
        const cap = o.rows * cols;
        agentList = agentsAll.slice(0, cap);
      }

      // agents section
      if (showAgents && agentList.length) {
        const sec = h('div', 'hm-section hm-agents hm-' + view);
        if (view === 'office') {
          const floor = h('div', 'hm-floor');
          for (const a of agentList) floor.append(agentCard(a, 'office'));
          sec.append(floor);
        } else if (view === 'cards') {
          const grid = h('div', 'hm-grid');
          for (const a of agentList) grid.append(agentCard(a, 'cards'));
          sec.append(grid);
        } else {
          const listEl = h('div', 'hm-list');
          for (const a of agentList) listEl.append(agentRow(a));
          sec.append(listEl);
        }
        if (agentList.length < agentsAll.length) {
          sec.append(h('div', 'hm-more', t('w.hermes.more', { n: agentsAll.length - agentList.length })));
        }
        body.append(sec);
      }

      // kanban section
      if (showKanban && hasBoards) {
        const titles = wantsTitles(f);
        const sec = h('div', 'hm-section hm-kanban hm-' + view);
        for (const b of boardsAll) sec.append(boardCard(b, view, titles));
        body.append(sec);
      }

      // fit to height: hide trailing items whole
      const items = [...body.querySelectorAll('.hm-agent, .hm-row, .hm-board, .hm-task')];
      // simple: reduce opacity? We'll leave grid overflow to CSS scroll.
      list = body;
    };

    const load = () => Promise.resolve();
    const tick = (async () => { render(); });
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => { lastKey = ''; render(); }) : null;
    ro?.observe(box);

    const update = () => { render(); };
    return { update, destroy() { ro?.disconnect(); } };
  },
};