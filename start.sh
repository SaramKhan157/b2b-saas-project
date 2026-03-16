#!/bin/bash

# ===============================
# Start both Django & Next.js
# Auto-kills old Next.js, removes lock, opens browser
# Shows a clear URL summary
# ===============================

# 1️⃣ Clear terminal
clear

echo "Starting both servers in one terminal..."
echo "Press CTRL-C to stop both servers."

# 2️⃣ Kill any old Next.js processes
NEXT_PID=$(lsof -ti :3000)
if [ ! -z "$NEXT_PID" ]; then
  echo "Killing old Next.js process: $NEXT_PID"
  kill -9 $NEXT_PID
fi

# 3️⃣ Remove .next dev lock
LOCK_FILE="./frontend/.next/dev/lock"
if [ -f "$LOCK_FILE" ]; then
  echo "Removing lock file..."
  rm -f $LOCK_FILE
fi

# 4️⃣ Start Django backend in background
echo "Starting Django backend..."
source ./backend/venv/bin/activate
python ./backend/manage.py runserver &
DJANGO_PID=$!

# 5️⃣ Start Next.js frontend in background
echo "Starting Next.js frontend..."
cd frontend
npm run dev &
NEXT_PID=$!
cd ..

# 6️⃣ Wait a few seconds for servers to start
sleep 3

# 7️⃣ Show URL summary
echo ""
echo "========================="
echo "🚀 Project Servers Ready!"
echo ""
echo "Backend: http://127.0.0.1:8000/"
echo "Frontend: http://localhost:3000/"
echo "========================="
echo ""

# 8️⃣ Open both in browser
open http://127.0.0.1:8000/
open http://localhost:3000/

# 9️⃣ Wait for both processes
wait $DJANGO_PID $NEXT_PIDc