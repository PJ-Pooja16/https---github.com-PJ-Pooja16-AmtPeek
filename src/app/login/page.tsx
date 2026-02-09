'use client';

import { GoogleAuthProvider, signInWithPopup, getAuth } from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { useFirebaseApp } from '@/firebase';
import { useRouter } from 'next/navigation';
import { doc, setDoc, getFirestore } from 'firebase/firestore';

export default function LoginPage() {
  const app = useFirebaseApp();
  const router = useRouter();

  const handleGoogleSignIn = async () => {
    if (!app) return;
    const auth = getAuth(app);
    const db = getFirestore(app);
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      // Create a user document in Firestore if it doesn't exist
      const userRef = doc(db, 'users', user.uid);
      await setDoc(userRef, {
        name: user.displayName,
        email: user.email,
        avatarId: 'avatar-me' // Default avatar for now
      }, { merge: true });

      router.push('/');
    } catch (error) {
      console.error("Authentication failed:", error);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="w-full max-w-sm p-8 space-y-6 bg-card rounded-lg shadow-lg">
        <div className="text-center">
          <h1 className="text-3xl font-bold">Welcome to AmtPeek</h1>
          <p className="text-muted-foreground">Sign in to track your expenses.</p>
        </div>
        <Button onClick={handleGoogleSignIn} className="w-full">
          Sign in with Google
        </Button>
      </div>
    </div>
  );
}
