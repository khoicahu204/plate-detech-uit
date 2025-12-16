#!/bin/bash

# Kill ports 8000 and 5173 to be safe
lsof -ti:8000 | xargs kill -9 2>/dev/null
lsof -ti:5173 | xargs kill -9 2>/dev/null

echo "Starting Backend..."
cd backend
# Run in background
python3 -m uvicorn main:app --reload --host 0.0.0.0 --port 8000 &
BACKEND_PID=$!
cd ..

echo "Starting Frontend..."
cd frontend/parking-fe
# Run in background
npm run dev -- --host &
FRONTEND_PID=$!
cd ../..

echo "Both services started!"
echo "Backend: http://localhost:8000"
echo "Frontend: http://localhost:5173"
echo "Press CTRL+C to stop both."

# Wait for both processes
trap "kill $BACKEND_PID $FRONTEND_PID; exit" INT
wait
