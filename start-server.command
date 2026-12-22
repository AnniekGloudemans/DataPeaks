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
  # --host: also reachable from a phone on the same Wi-Fi (not from outside your network)
  nohup ./node_modules/.bin/vite --host --port $PORT --strictPort > "$ROOT/server.log" 2>&1 &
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

# Address for a phone on the same network: the address of the connection this Mac is using
# (Wi-Fi, or a cable/dock), so it also works when Wi-Fi isn't en0
NET_IF=$(route -n get default 2>/dev/null | awk '/interface:/{print $2}')
LAN_IP=$(ipconfig getifaddr "$NET_IF" 2>/dev/null)
if [ -n "$LAN_IP" ]; then
  echo ""
  echo "On your phone (same network), open:  http://$LAN_IP:$PORT/"
  echo "(If an older server was already running, stop and start it again so the phone can connect.)"
else
  echo "No network connection found, so the site can't be opened on a phone right now."
fi
echo ""
echo "Double-click stop-server.command to stop it. You can close this window."
