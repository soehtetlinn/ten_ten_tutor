// src/lib/instructorService.ts
import { db } from './firebase';
import { collection, getDocs, doc, getDoc, updateDoc } from 'firebase/firestore';
import type { Instructor } from './types';

// This is an async function to mimic a real API call.
export async function getAllInstructors(): Promise<Instructor[]> {
  const instructorsCol = collection(db, 'instructors');
  const instructorSnapshot = await getDocs(instructorsCol);
  const instructorList = instructorSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Instructor));
  return instructorList;
}

export async function getInstructorById(id: string): Promise<Instructor | null> {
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
