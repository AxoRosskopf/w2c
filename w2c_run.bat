@echo off

REM Open frontend (Next.js)
start cmd /k "cd /d %~dp0front && npm run dev"

REM Open backend (FastAPI)
start cmd /k "cd /d %~dp0back && .\.venv\Scripts\Activate.bat && uvicorn main:app --reload"
