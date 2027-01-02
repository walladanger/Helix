@echo off
REM Walladanger GitHub Repository Clone Script
REM Run this batch file to clone your priority repositories

echo ========================================
echo Walladanger Repository Clone Script
echo ========================================
echo.

cd /d D:\GitHub

REM Create directory structure
if not exist "Helix" mkdir Helix
if not exist "OpenBot" mkdir OpenBot
if not exist "Revline" mkdir Revline
if not exist "Unsloth-MCP" mkdir Unsloth-MCP
if not exist "Local-AI-Launcher" mkdir Local-AI-Launcher
if not exist "GPU-Tools" mkdir GPU-Tools
if not exist "OBD-Tools" mkdir OBD-Tools

echo Creating directory structure...
echo.

REM Clone Priority 1 Repositories
echo Cloning Priority 1 Repositories...
echo [1/10] Cloning Helix...
git clone https://github.com/walladanger/Helix.git Helix
if %ERRORLEVEL% NEQ 0 goto Error

echo [2/10] Cloning OpenBot...
git clone https://github.com/walladanger/openbot.git OpenBot
if %ERRORLEVEL% NEQ 0 goto Error

echo [3/10] Cloning Revline...
git clone https://github.com/walladanger/Revline.git Revline
if %ERRORLEVEL% NEQ 0 goto Error

REM Clone Priority 2 Repositories
echo.
echo Cloning Priority 2 Repositories...
echo [4/10] Cloning Unsloth-MCP...
git clone https://github.com/walladanger/unsloth-mcp.git Unsloth-MCP
if %ERRORLEVEL% NEQ 0 goto Error

echo [5/10] Cloning Local-AI-Launcher...
git clone https://github.com/walladanger/Local-AI-Launcher.git Local-AI-Launcher
if %ERRORLEVEL% NEQ 0 goto Error

echo [6/10] Cloning local-agents-mcp...
git clone https://github.com/walladanger/local-agents-mcp.git Unsloth-MCP\local-agents-mcp
if %ERRORLEVEL% NEQ 0 goto Error

REM Clone Priority 3 Repositories
echo.
echo Cloning Priority 3 Repositories...
echo [7/10] Cloning GPUSelector...
git clone https://github.com/walladanger/GPUSelector.git GPU-Tools\GPUSelector
if %ERRORLEVEL% NEQ 0 goto Error

echo [8/10] Cloning CrashCompass...
git clone https://github.com/walladanger/CrashCompass.git GPU-Tools\CrashCompass
if %ERRORLEVEL% NEQ 0 goto Error

REM Clone Priority 4 Repositories
echo.
echo Cloning Priority 4 Repositories...
echo [9/10] Cloning car-data-logger...
git clone https://github.com/walladanger/car-data-logger.git OBD-Tools\car-data-logger
if %ERRORLEVEL% NEQ 0 goto Error

echo [10/10] Cloning Replit-obd...
git clone https://github.com/walladanger/Replit-obd.git OBD-Tools\Replit-obd
if %ERRORLEVEL% NEQ 0 goto Error

echo.
echo ========================================
echo All repositories cloned successfully!
echo ========================================
echo.
echo Location: D:\GitHub\
echo.
echo Summary:
echo - Helix: D:\GitHub\Helix\
echo - OpenBot: D:\GitHub\OpenBot\
echo - Revline: D:\GitHub\Revline\
echo - Unsloth-MCP: D:\GitHub\Unsloth-MCP\
echo - Local-AI-Launcher: D:\GitHub\Local-AI-Launcher\
echo - GPU Tools: D:\GitHub\GPU-Tools\
echo - OBD Tools: D:\GitHub\OBD-Tools\
echo.
echo Next steps:
echo 1. Navigate to each cloned repository
echo 2. Install dependencies (npm install, etc.)
echo 3. Configure settings as needed
echo 4. Set up workspace symlinks for quick access
echo.
goto End

:Error
echo.
echo ========================================
echo ERROR: One or more repositories failed to clone
echo ========================================
echo.
echo Please check your internet connection and try again
echo or manually clone the failed repositories:
echo.
pause
exit /b 1

:End
echo.
echo Press any key to continue...
pause > nul