# Agent Supervisor

Lokales Windows-Dashboard zum Beobachten und Steuern mehrerer Claude-Code-Sessions. Node.js 24, reines JavaScript, keine npm-Abhängigkeiten, kein Build.

## Aufbau
- `server.mjs`: HTTP-Server auf 127.0.0.1:47832, Einstiegspunkt
- `monitor.mjs`: liest Sessions und Protokolle unter `~/.claude`, erkennt Warnungen
- `paths.mjs`: Suche nach CLIs und Projektordnern, Umgebungsvariablen
- `assistant.mjs` + `codex.mjs`: Codex-Assistent; `team.mjs` + `claude.mjs`: Claude-Assistent
- `demo.mjs`: Simulation; `public/`: Oberfläche; `mod/`: Claude-Code-Mod (TypeScript)

## Befehle
- Start `start.cmd`, Stopp `stop.cmd`, Tests `npm test`

## Konfiguration
Optional: `AGENT_SUPERVISOR_PROJECTS`, `AGENT_SUPERVISOR_CLAUDE`, `AGENT_SUPERVISOR_CODEX`

## Hinweise
- Das Repository ist öffentlich gedacht: keine privaten Projektnamen, Pfade oder echten Sessiondaten einchecken.
- `runtime/` enthält Verbindungsschlüssel und bleibt ignoriert.
- Kein `"type"` in `package.json` setzen: `public/*.js` läuft als klassisches Skript im Browser und wird in Node importiert.
- Serveränderungen gelten erst nach einem Neustart.
- `LICENSE-Agent-Ops.txt` und `LICENSE-Lucide.txt` müssen erhalten bleiben.
