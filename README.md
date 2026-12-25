# Agent Supervisor

**Watch and steer all your Claude Code sessions and subagents in one local dashboard.** See which agent is stuck, approve tool requests and answer questions in the browser instead of searching through terminal tabs.

![Demo with simulated data: a warning about a stuck agent, approving an edit, answering a question and choosing a skill](docs/demo.gif)

- **Nothing to build.** Clone it and run `npm start`. No npm packages.
- **Try it without tokens.** The simulation works even without Claude Code.
- **Runs locally.** No extra account and no telemetry of its own. See [privacy](#privacy-and-security) for the details.

Runs on Windows and Ubuntu. **macOS support is experimental**: see [platform status](#platform-status). The interface is available in English and German.

> Independent community project. Not affiliated with, endorsed by or supported by Anthropic or OpenAI.

## What it does

- Shows running Claude Code sessions, their subagents, tool calls and token usage in one place.
- Warns about repeated errors, repeated actions, long silence, open questions and high plan usage.
- Lets you send messages, answer questions, approve or deny tool requests and stop turns through an optional Claude Code mod.
- Can compare up to four sessions and suggest next steps with Claude Code or the Codex CLI. You start this yourself, and it uses your own plan.
- Has a simulation mode with demo data, so you can try it without using tokens.

## Requirements

- [Node.js](https://nodejs.org/) 22.18 or newer
- [Claude Code](https://code.claude.com/docs/en/setup), installed and signed in, tested with 2.1.358
- Optional: Windows Terminal for shared tabs, and the Codex CLI for the Codex assistant

## Quick start

```
git clone https://github.com/mkh01/agent-supervisor.git
cd agent-supervisor
npm start
```

There is nothing to install or build. The dashboard opens at <http://127.0.0.1:47832/>. Click **Simulation** to try the demo, even without Claude Code.

| Command | What it does |
| --- | --- |
| `npm start` | Starts the dashboard and opens the browser |
| `npm run doctor` | Checks Node.js, Claude Code, login, project folder and port, and tells you how to fix problems |
| `npm run update` | Installs the latest release |
| `npm stop` | Stops the dashboard. Your Claude sessions keep running |

On Windows you can also double-click `start.cmd` and `stop.cmd`.

To connect a session, start it from the dashboard with **Start Claude**, or run `claude-supervised.cmd` (Windows) or `claude-supervised.sh` (macOS, Linux) from your project folder. Sessions started another way are shown for observation only.

### Updates

When a new [release](https://github.com/mkh01/agent-supervisor/releases) is available, `npm start` and the dashboard offer it. Nothing is installed without your click or answer. Claude sessions keep running.

- The update needs a folder installed with `git clone`. For a ZIP download, get the new version from the release page.
- If you changed files of the app, the update stops and changes nothing.
- If the new version does not start, the old one is restored.
- Enter `/reload-plugins` once in sessions that were already open.

Versions up to 0.5.0 do not have this feature yet. Run `git pull` once, then `npm stop` and `npm start`.

### Sessions without terminal windows

New sessions run without a window by default, using Claude Code's own background sessions. You chat, answer questions and approve actions in the dashboard. **Manage session → Open in terminal** opens a terminal when you want one, and you can close that window at any time.

Type `/` in the chat of the main agent, or select **Commands and skills**, to use your own skills, plugin skills and many built-in Claude commands. Commands that need their own menu, such as `/config` or `/model`, only work in the terminal.

- The first session in a new project opens a terminal once so that you can trust the folder.
- Claude pauses these sessions after about an hour without work and when the computer restarts. Continue them with **Start Claude → Paused sessions**.
- Without a window, Claude edits files directly in the project folder, just as in a terminal.
- Prefer terminals? Choose a tab or a separate window under **Display** when you start a session.

## Configuration

The interface starts in German for German browsers and in English for all others. Use the **DE/EN** button at the top to switch. The assistants and new interview sessions reply in the selected language.

The other settings are optional environment variables. Restart the dashboard after changing them.

| Variable | Purpose | Default |
| --- | --- | --- |
| `AGENT_SUPERVISOR_PROJECTS` | Folder that contains your projects | The folder next to this app |
| `AGENT_SUPERVISOR_CLAUDE` | Full path to the `claude` program | Usual install folders, then `PATH` |
| `AGENT_SUPERVISOR_CODEX` | Full path to the `codex` program | Usual install folders, then `PATH` |
| `AGENT_SUPERVISOR_UPDATE_CHECK` | Set to `off` to never ask GitHub for new releases | On |

## Platform status

| System | Status |
| --- | --- |
| Windows 11 | Main development platform |
| Ubuntu | Tested by the author with real Claude sessions in a terminal. Sessions without a window are new |
| macOS | Experimental. The author has no Mac |

The automated tests are set up to run on all three systems. They use stand-ins for Claude Code and the terminal window. On macOS, the first session you start may ask for permission to control Terminal. Please [report](https://github.com/mkh01/agent-supervisor/issues) what works and what does not, and include the output of `npm run doctor`. Remove private paths first.

## Privacy and security

- The server listens on `127.0.0.1` only and has no login. Use it on a computer you trust, and do not forward the port.
- Other programs running under your user account can control it.
- Monitoring is local. To find new releases, the app asks GitHub at startup and every 12 hours. It sends no data about you or your sessions. The assistants send session excerpts to Anthropic or OpenAI once you start them.
- Keep the `runtime` folder private. It contains the pairing keys. A copy for the mod is stored in `%LOCALAPPDATA%\AgentSupervisor` or `~/.agent-supervisor`.

See [SECURITY.md](SECURITY.md) to report a vulnerability.

## Documentation and development

The [full guide](docs/anleitung.de.md) is in German. Run the tests with `npm test`. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Credits

- Parts of `monitor.mjs` are adapted from [Agent Ops Dashboard](https://github.com/Pa8dy/Agent-Ops-Dashboard) by David Byers, [MIT](LICENSE-Agent-Ops.txt).
- Icons are from [Lucide](https://lucide.dev/), [ISC and MIT](LICENSE-Lucide.txt).
- Projects studied for ideas: [Agents at Work](https://github.com/natansalvadorligabo/agents-at-work), [Mission Control](https://github.com/CosmonautJones/mission-control), [claudewatch](https://github.com/blackwell-systems/claudewatch), [reinwatch](https://github.com/sofumel/reinwatch), [Claude Code Watchdog](https://github.com/matteoantoci/claude-code-watchdog) and [Next Steps Supervisor](https://github.com/DannyMac180/skills/tree/main/modsmith/templates/next-steps-supervisor).

## License

[MIT](LICENSE) © 2026 Mahmoud Khawatmi. The adapted code and icons keep their own licenses.
