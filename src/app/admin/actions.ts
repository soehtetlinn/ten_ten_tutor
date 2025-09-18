// src/app/admin/actions.ts
'use server';

import { getAuth } from 'firebase-admin/auth';
import { adminApp } from '@/lib/firebase-admin';
import { createInstructor as createInstructorProfile } from '@/lib/instructorService';
import { deleteDoc, doc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { InstructorProfileData } from '@/lib/instructorService';

export async function createInstructorAccount(
  data: InstructorProfileData & { password: string }
) {
  try {
    const auth = getAuth(adminApp);
    
    // 1. Create the user in Firebase Auth using the Admin SDK
    const userRecord = await auth.createUser({
      email: data.email,
      password: data.password,
      displayName: data.name,
      disabled: false,
    });

    // 2. Create the instructor profile in Firestore
    await createInstructorProfile(userRecord.uid, data);

    return { success: true, userId: userRecord.uid };
  } catch (error: any) {
    console.error('Error creating instructor account:', error);
    
    let errorMessage = 'An unexpected error occurred.';
    if (error.code === 'auth/email-already-exists') {
      errorMessage = 'This email is already in use by another account.';
    } else if (error.message) {
      errorMessage = error.message;
    }

    return { success: false, error: errorMessage };
  }
}


export async function deleteInstructorAccount(instructorId: string) {
    try {
        const auth = getAuth(adminApp);

        // 1. Delete from Firestore
        const instructorDocRef = doc(db, 'instructors', instructorId);
        await deleteDoc(instructorDocRef);

        // 2. Delete from Firebase Auth
        await auth.deleteUser(instructorId);

        return { success: true };
    } catch (error: any) {
        console.error('Error deleting instructor account:', error);
        return { success: false, error: error.message || 'An unexpected error occurred.' };
    }
}

export async function deleteCourseAsAdmin(courseId: string) {
    try {
        // Since this is a server action using admin credentials, 
        // we can directly delete from firestore.
        const courseDocRef = doc(db, 'courses', courseId);
        await deleteDoc(courseDocRef);
        return { success: true };
    } catch (error: any) {
        console.error('Error deleting course:', error);
        return { success: false, error: error.message || 'An unexpected error occurred.' };
    }
}