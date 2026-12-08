'use strict';
// PhoneBox interface translations for the Hermes office widget. See docs/DEVELOPMENT.md for the locale checks.
// Loads after locale-zz-night.js and uses its deep merge (check-release.py parses the literal below).
window.PhoneBoxLocaleData = Object.assign(pbNightMerge(window.PhoneBoxLocaleData || {}, {
  "en": {
    "strings": {
      "w.hermes.title": "Hermes",
      "w.hermes.online": "Gateway online",
      "w.hermes.offline": "Gateway offline",
      "w.hermes.agentsCount": "{n} agents",
      "w.hermes.busyCount": "{n} busy",
      "w.hermes.working": "working",
      "w.hermes.idle": "idle",
      "w.hermes.offlineAgent": "offline",
      "w.hermes.tokens": "tokens",
      "w.hermes.sessionsCount": "{n} sessions",
      "w.hermes.kanban": "Kanban",
      "w.hermes.todo": "todo",
      "w.hermes.blocked": "blocked",
      "w.hermes.done": "done",
      "w.hermes.backlog": "backlog",
      "w.hermes.running": "running",
      "w.hermes.tasksDone": "{done}/{total} done",
      "w.hermes.titlesOff": "Task titles are off in Settings › Hermes",
      "w.hermes.noTasks": "No tasks",
      "w.hermes.none": "No Hermes profiles or kanban boards found",
      "w.hermes.officeOff": "Turn on the Hermes office in Settings › Hermes",
      "w.hermes.more": "+{n} more"
    }
  }
}));