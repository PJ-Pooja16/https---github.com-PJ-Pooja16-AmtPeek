'use client';
import { useEffect } from 'react';
import { errorEmitter } from '@/firebase/error-emitter';
import { useToast } from '@/hooks/use-toast';
import { FirestorePermissionError } from '@/firebase/errors';

export function FirebaseErrorListener() {
    const { toast } = useToast();

    useEffect(() => {
        const handlePermissionError = (error: FirestorePermissionError) => {
            console.error('Firestore Permission Error:', error.toContextObject());
            toast({
                variant: 'destructive',
                title: 'Permission Denied',
                description: process.env.NODE_ENV === 'development' ? error.message : 'You do not have permission to perform this action.',
            });
             if (process.env.NODE_ENV === 'development') {
                // In development, we can throw the error to show the Next.js overlay
                throw error;
            }
        };

        errorEmitter.on('permission-error', handlePermissionError);

        return () => {
            errorEmitter.off('permission-error', handlePermissionError);
        };
    }, [toast]);

    return null;
}