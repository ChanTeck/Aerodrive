# AeroDrive

AeroDrive is a car rental app for discovering vehicles, managing bookings, and connecting renters with hosts.

## Features

- Browse and filter available vehicles
- View vehicle details and make bookings
- Manage customer bookings and host listings
- Admin tools for fleet and booking management
- In-app chat and optional Supabase data sync
- Android app powered by Capacitor

## Run locally

**Requirements:** Node.js and npm

```bash
npm install
npm run dev
```

Vite prints the local development URL in the terminal.

## Connect Supabase (optional)

The app can use Supabase for persistent data. Add your project URL and anon key to a `.env` file using `.env.example` as a guide, or configure the connection in the app. Never put a Supabase service-role key or other private server key in this client app.

## Run the Android app

Build the web app and sync it to the Android project:

```bash
npm run build
npx cap sync android
```

Then open the `android` folder in Android Studio and run the app on an emulator or device.

## Tech stack

React, TypeScript, Vite, Capacitor, and Supabase.
