// src/app/admin/actions.ts
'use server';

import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { getAdminApp } from '@/lib/firebase-admin';
import { verifyAdmin } from '@/lib/admin-auth';
import type { InstructorProfileData, Instructor } from '@/lib/instructorService';
import type { Course } from '@/lib/types';


export async function createInstructorAccount(
  data: InstructorProfileData & { password: string }
) {
  try {
    await verifyAdmin(); // Secure the action
    const adminApp = await getAdminApp();
    const auth = getAuth(adminApp);
    const adminDb = getFirestore(adminApp);
    
    // 1. Create the Auth user
    const userRecord = await auth.createUser({
      email: data.email,
      password: data.password,
      displayName: data.name,
      disabled: false,
    });

    // 2. Create the Firestore instructor document using the Admin SDK
    const instructorDocRef = adminDb.collection('instructors').doc(userRecord.uid);
    
    const newInstructorData: Omit<Instructor, 'id'> = {
        name: data.name,
        email: data.email,
        avatarUrl: `https://placehold.co/128x128.png?text=${data.name.charAt(0)}`,
        bio: data.bio,
        subjects: data.subjects,
        qualifications: data.qualifications,
        rating: 0,
        reviews: 0,
        weeklyAvailability: {},
        dateOverrides: {},
        timezone: 'Asia/Yangon',
    };
    
    await instructorDocRef.set(newInstructorData);

    return { success: true, userId: userRecord.uid };
  } catch (error: any) {
    console.error('Error creating instructor account:', error);
    
    let errorMessage = error.message || 'An unexpected error occurred.';
    if (error.code === 'auth/email-already-exists') {
      errorMessage = 'This email is already in use by another account.';
    }

    return { success: false, error: errorMessage };
  }
}

export async function updateInstructorAsAdmin(instructorId: string, data: any) {
    try {
        await verifyAdmin(); // Secure the action
        const adminApp = await getAdminApp();
        const adminDb = getFirestore(adminApp);
        const instructorDocRef = adminDb.collection('instructors').doc(instructorId);
        await instructorDocRef.update(data);
        return { success: true };
    } catch (error: any) {
        console.error('Error updating instructor profile as admin:', error);
        return { success: false, error: error.message || 'An unexpected error occurred.' };
    }
}


export async function deleteInstructorAccount(instructorId: string) {
    try {
        await verifyAdmin(); // Secure the action
        const adminApp = await getAdminApp();
        const auth = getAuth(adminApp);
        const adminDb = getFirestore(adminApp);

        // Use the Admin SDK to delete the Firestore document
        const instructorDocRef = adminDb.collection('instructors').doc(instructorId);
        await instructorDocRef.delete();

        // Use the Admin SDK to delete the Auth user
        await auth.deleteUser(instructorId);

        return { success: true };
    } catch (error: any) {
        console.error('Error deleting instructor account:', error);
        return { success: false, error: error.message || 'An unexpected error occurred.' };
    }
}


export async function updateCourseAsAdmin(courseId: string, data: Partial<Course>) {
    try {
        await verifyAdmin(); // Secure the action
        const adminApp = await getAdminApp();
        const adminDb = getFirestore(adminApp);
        const courseDocRef = adminDb.collection('courses').doc(courseId);
        await courseDocRef.update(data);
        return { success: true };
    } catch (error: any) {
        console.error('Error updating course as admin:', error);
        return { success: false, error: error.message || 'An unexpected error occurred.' };
    }
}


export async function deleteCourseAsAdmin(courseId: string) {
    try {
        await verifyAdmin(); // Secure the action
        const adminApp = await getAdminApp();
        const adminDb = getFirestore(adminApp);
        const courseDocRef = adminDb.collection('courses').doc(courseId);
        await courseDocRef.delete();
        return { success: true };
    } catch (error: any) {
        console.error('Error deleting course:', error);
        return { success: false, error: error.message || 'An unexpected error occurred.' };
    }
}
