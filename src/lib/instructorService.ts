// src/lib/instructorService.ts
import { db } from './firebase';
import { collection, getDocs, doc, getDoc, updateDoc, setDoc } from 'firebase/firestore';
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

export async function updateInstructorProfile(id: string, data: Partial<Instructor>) {
    const instructorDocRef = doc(db, 'instructors', id);
    await updateDoc(instructorDocRef, data);
}

type InstructorProfileData = {
    name: string;
    email: string;
    bio: string;
    subjects: string[];
    qualifications: string[];
}

export async function createInstructor(uid: string, data: InstructorProfileData) {
    const instructorDocRef = doc(db, 'instructors', uid);
    const newInstructor: Omit<Instructor, 'id' | 'email'> = {
        name: data.name,
        avatarUrl: 'https://placehold.co/100x100.png',
        bio: data.bio,
        rating: 0,
        reviews: 0,
        subjects: data.subjects,
        qualifications: data.qualifications,
        availability: {},
    };
    await setDoc(instructorDocRef, newInstructor);
}
