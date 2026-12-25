# Security

Please do not open a public issue for a vulnerability. Use **Security → Report a vulnerability** in this repository and include the steps to reproduce it. Remove keys and private session content first.

Only the latest version on `main` receives fixes.

The server is designed for a single trusted computer. It listens on `127.0.0.1` and has no login, so other programs running under the same Windows account can control it. This is a known limit. Access from another computer or from a website would be a vulnerability.
