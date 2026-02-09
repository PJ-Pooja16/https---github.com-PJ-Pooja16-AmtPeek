'use client';

import { ReactNode } from 'react';
import { initializeApp, getApps, getApp, type FirebaseOptions } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

import firebaseConfig from './config';
import { FirebaseProvider } from './provider';

function initializeFirebase(config: FirebaseOptions) {
  const app = !getApps().length ? initializeApp(config) : getApp();
  const auth = getAuth(app);
  const firestore = getFirestore(app);
  
  return { app, auth, firestore };
}

const { app, auth, firestore } = initializeFirebase(firebaseConfig);

export function FirebaseClientProvider({ children }: { children: ReactNode }) {
  if (!app || !auth || !firestore) {
      return <>{children}</>;
  }

  return (
    <FirebaseProvider app={app} auth={auth} firestore={firestore}>
      {children}
    </FirebaseProvider>
  );
}
