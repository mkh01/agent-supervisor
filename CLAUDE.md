# Agent Supervisor

Lokales Dashboard (Windows, experimentell macOS und Linux) zum Beobachten und Steuern mehrerer Claude-Code-Sessions. Node.js ab 22.18, reines JavaScript, keine npm-Abhängigkeiten, kein Build.

## Aufbau
- `server.mjs`: HTTP-Server auf 127.0.0.1:47832, Einstiegspunkt
- `monitor.mjs`: liest Sessions und Protokolle unter `~/.claude`, erkennt Warnungen
- `cli.mjs`: Start, Stopp, Diagnose, `claude` mit Mod. Alle `.cmd`- und `.sh`-Dateien rufen nur dieses Skript auf
- `background.mjs`: Sessions ohne Fenster über `claude --bg`, `respawn` und `stop`
- `commands.mjs`: Befehle und Skills aus `$.command.list()`. Eingebaute Befehle nur aus der geprüften Liste, der Rest braucht das Terminal
- `public/markdown.js`: farbige, maskierte Darstellung von Claudes Antworten; `public/slash.js`: Befehlsliste im Chat
- `terminal.mjs`: neue Terminalfenster unter macOS und Linux
- `paths.mjs`: Suche nach CLIs und Projektordnern, Umgebungsvariablen
- `assistant.mjs` + `codex.mjs`: Codex-Assistent; `team.mjs` + `claude.mjs`: Claude-Assistent
- `demo.mjs`: Simulation; `public/`: Oberfläche; `mod/`: Claude-Code-Mod (TypeScript)

## Befehle
- `npm start`, `npm stop`, `npm run doctor`, `npm test`

## Konfiguration
Optional: `AGENT_SUPERVISOR_PROJECTS`, `AGENT_SUPERVISOR_CLAUDE`, `AGENT_SUPERVISOR_CODEX`

## Hinweise
- Oberfläche zweisprachig: deutscher Quelltext ist der Schlüssel, `tr('…')` im Browser, Englisch in `public/i18n.js`. Der Server sendet deutsche Meldungen, der Browser übersetzt sie. `i18n.test.mjs` findet fehlende Texte.
- Das Repository ist öffentlich gedacht: keine privaten Projektnamen, Pfade oder echten Sessiondaten einchecken.
- `runtime/` enthält Verbindungsschlüssel und bleibt ignoriert.
- Kein `"type"` in `package.json` setzen: `public/*.js` läuft als klassisches Skript im Browser und wird in Node importiert.
- `smoke.test.mjs` spielt einen neuen Nutzer mit leerem Benutzerordner durch. `AGENT_SUPERVISOR_TEST_PORT` ist nur für Tests, der Mod nutzt fest 47832.
- Serveränderungen gelten erst nach einem Neustart.
- `LICENSE-Agent-Ops.txt` und `LICENSE-Lucide.txt` müssen erhalten bleiben.
