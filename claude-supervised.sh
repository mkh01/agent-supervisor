#!/bin/sh
command -v node >/dev/null 2>&1 || { echo "Node.js 22.18 or newer is required: https://nodejs.org/" >&2; exit 1; }
exec node "$(dirname -- "$0")/cli.mjs" claude "$@"
