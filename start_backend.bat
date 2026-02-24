@echo off
cd backend
echo Starting Loka Agents Backend...
python -m uvicorn app.main:app --reload
pause
