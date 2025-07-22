// src/lib/instructorService.ts
import { db } from './firebase';
import { collection, getDocs, doc, getDoc, updateDoc, setDoc, deleteDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import type { Instructor } from './types';

// This is an async function to mimic a real API call.
export async function getAllInstructors(): Promise<Instructor[]> {
  const instructorsCol = collection(db, 'instructors');
  const instructorSnapshot = await getDocs(instructorsCol);
  const instructorList = instructorSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Instructor));
  return instructorList;
}

export async function getInstructorById(id: string): Promise<Instructor | null> {
  if (!id) {
    console.error("getInstructorById was called with a null or undefined id.");
    return null;
  }
  const instructorDocRef = doc(db, 'instructors', id);
  const instructorSnap = await getDoc(instructorDocRef);

  if (instructorSnap.exists()) {
    return { id: instructorSnap.id, ...instructorSnap.data() } as Instructor;
  } else {
    return null;
  }
}

export async function updateInstructorProfile(id: string, data: Partial<Omit<Instructor, 'id' | 'email'>> | { subscribers: any }) {
    const instructorDocRef = doc(db, 'instructors', id);
    await updateDoc(instructorDocRef, data);
}

// This type is now specific for profile creation from the admin dashboard.
export type InstructorProfileData = {
    name: string;
    email: string;
    bio: string;
    subjects: string[];
    qualifications: string[];
}

export async function createInstructor(uid: string, data: InstructorProfileData) {
    const instructorDocRef = doc(db, 'instructors', uid);
    
    // Create a default instructor profile, using all data from the admin form
    // and setting default values for fields not on the form.
    const newInstructorData: Omit<Instructor, 'id'> = {
        name: data.name,
        email: data.email,
        bio: data.bio,
        subjects: data.subjects,
        qualifications: data.qualifications,
        avatarUrl: 'https://placehold.co/100x100.png',
        rating: 0,
        reviews: 0,
        weeklyAvailability: {},
        dateOverrides: {},
        timezone: 'Asia/Yangon',
        subscribers: [], // Initialize with an empty array
    };

    // Use setDoc with the provided uid to ensure the document ID matches the auth ID
    await setDoc(instructorDocRef, newInstructorData);
}

export async function deleteInstructor(id: string): Promise<void> {
    // Note: This only deletes the Firestore document.
    // It does not delete the Firebase Auth user. That should be handled separately
    // if you need to fully remove the user's login credentials.
    // We also don't yet handle deleting an instructor's courses, which would need to be addressed in a real app.
    const instructorDocRef = doc(db, 'instructors', id);
    await deleteDoc(instructorDocRef);
}
