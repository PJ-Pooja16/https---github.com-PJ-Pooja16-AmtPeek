'use client';

import { initializeApp, getApps, getApp, type FirebaseOptions } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import firebaseConfig from './config';

export function initializeFirebase(config: FirebaseOptions = firebaseConfig) {
  const app = !getApps().length ? initializeApp(config) : getApp();
  const auth = getAuth(app);
  const firestore = getFirestore(app);
  
  return { app, auth, firestore };
}

// These are exported for convenience.
const { app, auth, firestore } = initializeFirebase();
export { app, auth, firestore };

export { FirebaseProvider, useFirebaseApp, useFirestore, useAuth, useFirebase } from './provider';
export { useCollection } from './firestore/use-collection';
export { useDoc } from './firestore/use-doc';
export { useUser } from './auth/use-user';
