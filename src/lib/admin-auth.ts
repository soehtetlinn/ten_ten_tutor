// src/lib/admin-auth.ts
'use server';

import { getAuth } from 'firebase-admin/auth';
import { getAdminApp } from '@/lib/firebase-admin';
import { headers } from 'next/headers';

const ADMIN_EMAILS = (process.env.NEXT_PUBLIC_ADMIN_EMAILS || 'admin@example.com').split(',');

/**
 * Verifies the Firebase session token from the request headers and checks if the user is an admin.
 * Throws an error if the user is not authenticated or not an admin.
 * @returns {Promise<string>} The UID of the verified admin user.
 */
export async function verifyAdmin(): Promise<string> {
    const authorization = headers().get('Authorization');
    if (!authorization?.startsWith('Bearer ')) {
        throw new Error('Unauthorized: No token provided.');
    }
    
    const idToken = authorization.split('Bearer ')[1];
    if (!idToken) {
        throw new Error('Unauthorized: Invalid token format.');
    }
    
    try {
        const adminApp = await getAdminApp();
        const auth = getAuth(adminApp);
        const decodedToken = await auth.verifyIdToken(idToken);
        
        if (!decodedToken.email || !ADMIN_EMAILS.includes(decodedToken.email)) {
             throw new Error('Forbidden: User is not an admin.');
        }

        return decodedToken.uid;

    } catch (error) {
        console.error('Admin verification failed:', error);
        throw new Error('Forbidden: Invalid or expired token.');
    }
}
