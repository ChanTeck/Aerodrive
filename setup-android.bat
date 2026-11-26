@echo off
echo ========================================================
echo   AeroDrive - Automated Android Studio Setup (Windows)
echo ========================================================
echo.
echo Step 1: Installing dependencies...
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Failed to install npm packages. Make sure Node.js is installed.
    pause
    exit /b %ERRORLEVEL%
)

echo.
echo Step 2: Adding Capacitor Android dependencies...
call npm install @capacitor/core @capacitor/cli @capacitor/android
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Failed to install Capacitor.
    pause
    exit /b %ERRORLEVEL%
)

echo.
echo Step 3: Initializing Capacitor configuration...
if not exist "capacitor.config.json" (
    call npx cap init AeroDrive com.aerodrive.app --web-dir dist
)

echo.
echo Step 4: Building web assets into dist/...
call npm run build
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Build failed.
    pause
    exit /b %ERRORLEVEL%
)

echo.
echo Step 5: Generating native Android Studio project...
if not exist "android" (
    call npx cap add android
) else (
    call npx cap sync android
)

echo.
echo Step 6: Mirroring component source code to Android Studio assets...
if not exist "android\app\src\main\assets\components" mkdir "android\app\src\main\assets\components"
xcopy /E /I /Y "src\components" "android\app\src\main\assets\components"
if not exist "android\source_components" mkdir "android\source_components"
xcopy /E /I /Y "src" "android\source_components"

echo.
echo ========================================================
echo   SUCCESS! Launching Android Studio...
echo ========================================================
echo Opening the native Android project in Android Studio...
call npx cap open android
pause
