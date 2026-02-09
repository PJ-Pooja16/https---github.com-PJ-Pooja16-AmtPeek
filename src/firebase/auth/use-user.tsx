'use client';
import { useEffect, useState, useMemo } from 'react';
import { getAuth, onAuthStateChanged, type User } from 'firebase/auth';
import { usePathname, useRouter } from 'next/navigation';
import { useFirebaseApp, useFirestore } from '../provider';
import { useDoc } from '../firestore/use-doc';
import { doc } from 'firebase/firestore';
import type { Person } from '@/lib/types';

export type AppUser = User & Person;

export const useUser = () => {
  const app = useFirebaseApp();
  const db = useFirestore();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!app) return;
    const auth = getAuth(app);
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUser(user);
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [app]);
  
  useEffect(() => {
    if (!loading && !user && pathname !== '/login') {
      router.push('/login');
    }
  }, [loading, user, pathname, router]);

  const userProfileRef = useMemo(() => {
    if (!db || !user) return null;
    return doc(db, 'users', user.uid);
  }, [db, user]);

  const { data: profile, loading: profileLoading } = useDoc(userProfileRef);

  const appUser = useMemo(() => {
    if (!user) return null;
    if (!profile) return { ...user, id: user.uid, name: user.displayName || 'User', avatarId: 'avatar-me' }; // a default
    return { ...user, ...profile, id: user.uid };
  }, [user, profile]);

  return { user: appUser as AppUser | null, loading: loading || profileLoading };
};
