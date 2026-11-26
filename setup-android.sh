#!/bin/bash
set -e

echo "========================================================"
echo "  AeroDrive - Automated Android Studio Setup (Mac/Linux)"
echo "========================================================"
echo ""

echo "Step 1: Installing dependencies..."
npm install

echo ""
echo "Step 2: Adding Capacitor Android dependencies..."
npm install @capacitor/core @capacitor/cli @capacitor/android

echo ""
echo "Step 3: Initializing Capacitor configuration..."
if [ ! -f "capacitor.config.json" ]; then
    npx cap init AeroDrive com.aerodrive.app --web-dir dist
fi

echo ""
echo "Step 4: Building web assets into dist/..."
npm run build

echo ""
echo "Step 5: Generating native Android Studio project..."
if [ ! -d "android" ]; then
    npx cap add android
else
    npx cap sync android
fi

echo ""
echo "Step 6: Mirroring component source code to Android Studio assets..."
mkdir -p android/app/src/main/assets/components
cp -r src/components/* android/app/src/main/assets/components/
mkdir -p android/source_components
cp -r src/* android/source_components/

echo ""
echo "========================================================"
echo "  SUCCESS! Opening in Android Studio..."
echo "========================================================"
npx cap open android
