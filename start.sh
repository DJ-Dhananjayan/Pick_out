#!/bin/bash

ROOT="$(cd "$(dirname "$0")" && pwd)"

# Kill anything already on these ports (stale old runs)
lsof -ti:7090 | xargs kill -9 2>/dev/null
lsof -ti:5173 | xargs kill -9 2>/dev/null
lsof -ti:5174 | xargs kill -9 2>/dev/null
lsof -ti:5175 | xargs kill -9 2>/dev/null
sleep 1

# Start backend
sh "$ROOT/mvnw" -f "$ROOT/pom.xml" spring-boot:run > "$ROOT/backend.log" 2>&1 &
BACKEND_PID=$!

# Start frontend
cd "$ROOT/frontend"
[ ! -d "node_modules" ] && npm install --silent
npm run dev > "$ROOT/frontend.log" 2>&1 &
FRONTEND_PID=$!

# Wait for frontend then open browser
for i in $(seq 1 30); do
  URL=$(grep -oE 'http://localhost:[0-9]+' "$ROOT/frontend.log" 2>/dev/null | head -1)
  [ -n "$URL" ] && break
  sleep 1
done

open "${URL:-http://localhost:5173}"

# Clean stop on Ctrl+C
trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" INT TERM
wait
