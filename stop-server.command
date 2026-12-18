#!/bin/bash
# Double-click to stop the DataPeaks dev server.
cd "$(dirname "$0")" || exit 1
PORT=5173
stopped=0

if [ -f .server.pid ]; then
  pid=$(cat .server.pid)
  if kill "$pid" 2>/dev/null; then stopped=1; fi
  rm -f .server.pid
fi

# Fall back to whatever node process is still listening on the dev port
# (e.g. a server that was started from a terminal).
for pid in $(lsof -ti tcp:$PORT -sTCP:LISTEN 2>/dev/null); do
  if ps -p "$pid" -o comm= | grep -q node; then
    kill "$pid" && stopped=1
  fi
done

if [ $stopped = 1 ]; then echo "DataPeaks server stopped."; else echo "No server was running."; fi
