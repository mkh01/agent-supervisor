# Agent Supervisor

A local dashboard for watching and steering several Claude Code sessions and their subagents.

![Agent Supervisor showing simulated demo sessions](docs/screenshot.png)

**Windows only. The interface is currently in German.** An English interface is planned. Contributions are welcome.

> Independent community project. Not affiliated with, endorsed by or supported by Anthropic or OpenAI.

## What it does

- Shows running Claude Code sessions, their subagents, tool calls and token usage in one place.
- Warns about repeated errors, repeated actions, long silence, open questions and high plan usage.
- Lets you send messages, answer questions, approve or deny tool requests and stop turns through an optional Claude Code mod.
- Can compare up to four sessions and suggest next steps with Claude Code or the Codex CLI. You start this yourself, and it uses your own plan.
- Has a simulation mode with demo data, so you can try it without using tokens.

There are no npm dependencies and no telemetry of its own.

## Requirements

- Windows with [Node.js](https://nodejs.org/) 24 or newer
- [Claude Code](https://code.claude.com/docs/en/overview), tested with 2.1.358
- Optional: Windows Terminal for shared tabs, and the Codex CLI for the Codex assistant

## Quick start

```bat
git clone https://github.com/mkh01/agent-supervisor.git
cd agent-supervisor
start.cmd
```

The dashboard opens at <http://127.0.0.1:47832/>. Click **Simulation** to try the demo. `stop.cmd` stops the dashboard, and your Claude sessions keep running.

To connect a session, start it from the dashboard with **Claude starten**, or run `claude-supervised.cmd` from your project folder.

## Configuration

All settings are optional environment variables. Restart the dashboard after changing them.

| Variable | Purpose | Default |
| --- | --- | --- |
| `AGENT_SUPERVISOR_PROJECTS` | Folder that contains your projects | The folder next to this app |
| `AGENT_SUPERVISOR_CLAUDE` | Full path to `claude.exe` | npm install, then `~/.local/bin`, then `PATH` |
| `AGENT_SUPERVISOR_CODEX` | Full path to `codex.exe` | Standard install folder, then `PATH` |

## Privacy and security

- The server listens on `127.0.0.1` only and has no login. Use it on a computer you trust, and do not forward the port.
- Other programs running under your Windows account can control it.
- Monitoring is local. The assistants send session excerpts to Anthropic or OpenAI once you start them.
- Keep the `runtime` folder private. It contains the pairing keys.

See [SECURITY.md](SECURITY.md) to report a vulnerability.

## Documentation and development

The [full guide](docs/anleitung.de.md) is in German. Run the tests with `npm test`. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Credits

- Parts of `monitor.mjs` are adapted from [Agent Ops Dashboard](https://github.com/Pa8dy/Agent-Ops-Dashboard) by David Byers, [MIT](LICENSE-Agent-Ops.txt).
- Icons are from [Lucide](https://lucide.dev/), [ISC and MIT](LICENSE-Lucide.txt).
- Projects studied for ideas: [Agents at Work](https://github.com/natansalvadorligabo/agents-at-work), [Mission Control](https://github.com/CosmonautJones/mission-control), [claudewatch](https://github.com/blackwell-systems/claudewatch), [reinwatch](https://github.com/sofumel/reinwatch), [Claude Code Watchdog](https://github.com/matteoantoci/claude-code-watchdog) and [Next Steps Supervisor](https://github.com/DannyMac180/skills/tree/main/modsmith/templates/next-steps-supervisor).

## License

[MIT](LICENSE) © 2026 Mahmoud Khawatmi. The adapted code and icons keep their own licenses.
