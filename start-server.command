#!/bin/bash
# Double-click to start the DataPeaks dev server and open it in the browser.
cd "$(dirname "$0")" || exit 1
ROOT="$PWD"
PORT=5173
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"

if lsof -ti tcp:$PORT -sTCP:LISTEN >/dev/null 2>&1; then
  echo "Server is already running."
else
  cd DataPeaks || exit 1
  if [ ! -d node_modules ]; then
    echo "Installing dependencies (first run only)..."
    npm install || { echo "npm install failed"; read -n 1 -s -r -p "Press any key to close"; exit 1; }
  fi
  nohup ./node_modules/.bin/vite --port $PORT --strictPort > "$ROOT/server.log" 2>&1 &
  echo $! > "$ROOT/.server.pid"
  echo "Starting server..."
  for _ in $(seq 1 30); do
    lsof -ti tcp:$PORT -sTCP:LISTEN >/dev/null 2>&1 && break
    sleep 0.5
  done
  if ! lsof -ti tcp:$PORT -sTCP:LISTEN >/dev/null 2>&1; then
    echo "Server failed to start. Log:"; cat "$ROOT/server.log"
    read -n 1 -s -r -p "Press any key to close"; exit 1
  fi
fi

open "http://localhost:$PORT/"
echo "DataPeaks is running at http://localhost:$PORT/"
echo "Double-click stop-server.command to stop it. You can close this window."
