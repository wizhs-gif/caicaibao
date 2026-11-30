@echo off
setlocal
cd /d "%~dp0"
set "GAME_NODE=%~dp0.runtime\node.exe"
if exist "%GAME_NODE%" goto launch
set "GAME_NODE="
for /f "delims=" %%N in ('where node.exe 2^>nul') do if not defined GAME_NODE set "GAME_NODE=%%N"
if defined GAME_NODE goto launch
echo Node.js was not found. Restore .runtime or install Node.js 20 or newer.
pause
exit /b 1
:launch
set "HOST=0.0.0.0"
"%GAME_NODE%" "%~dp0server.mjs"
pause
