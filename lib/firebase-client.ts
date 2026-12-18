"use client";

import { getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { connectAuthEmulator, getAuth, type Auth } from "firebase/auth";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export function isClientFirebaseConfigured(): boolean {
  return Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);
}

let emulatorConnected = false;

function getClientApp(): FirebaseApp {
  const apps = getApps();
  if (apps.length) return apps[0];

  if (!isClientFirebaseConfigured()) {
    throw new Error(
      "Firebase client environment variables are missing. Configure NEXT_PUBLIC_FIREBASE_* in .env.local.",
    );
  }
  return initializeApp(firebaseConfig);
}

export function getClientAuth(): Auth {
  const auth = getAuth(getClientApp());
  const emulatorHost = process.env.NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST;
  if (emulatorHost && !emulatorConnected) {
    emulatorConnected = true;
    const url = emulatorHost.startsWith("http") ? emulatorHost : `http://${emulatorHost}`;
    connectAuthEmulator(auth, url, { disableWarnings: true });
  }
  return auth;
}
