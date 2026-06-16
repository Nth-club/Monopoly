/// <reference types="vite/client" />
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp, getApps, getApp } from 'firebase/app';
import { getDatabase, Database } from 'firebase/database';

const config = {
  apiKey: import.meta.env.VITE_FB_API_KEY || '',
  authDomain: import.meta.env.VITE_FB_AUTH_DOMAIN || '',
  databaseURL: import.meta.env.VITE_FB_DB_URL || '',
  projectId: import.meta.env.VITE_FB_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FB_STORAGE || '',
  messagingSenderId: import.meta.env.VITE_FB_MSG_ID || '',
  appId: import.meta.env.VITE_FB_APP_ID || '',
};

const isFirebaseConfigured = !!config.databaseURL && config.databaseURL !== 'YOUR_FIREBASE_DB_URL' && !!config.apiKey;

let app;
let db: Database | null = null;

if (isFirebaseConfigured) {
  try {
    app = getApps().length === 0 ? initializeApp(config) : getApp();
    db = getDatabase(app);
    console.log('Firebase Realtime Database initialized successfully.');
  } catch (error) {
    console.error('Failed to initialize Firebase app:', error);
  }
} else {
  console.warn('Firebase DB URL or API Key is missing. The game will run in Local Play / Pass & Play Offline Mode.');
}

export { db, isFirebaseConfigured };
