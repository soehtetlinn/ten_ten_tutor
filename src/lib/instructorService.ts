// src/lib/instructorService.ts
import { db } from './firebase';
import { collection, getDocs, doc, getDoc } from 'firebase/firestore';
import type { Instructor } from './types';

const instructorsCollection = collection(db, 'instructors');

export async function getAllInstructors(): Promise<Instructor[]> {
  try {
    const snapshot = await getDocs(instructorsCollection);
    return snapshot.docs.map(doc => ({
      ...doc.data(),
      id: doc.id,
    } as Instructor));
  } catch (error) {
    console.error("Error fetching instructors: ", error);
    return [];
  }
}

export async function getInstructorById(id: string): Promise<Instructor | null> {
  if (!id) {
    console.error("getInstructorById called with no ID.");
    return null;
  }
  try {
    const docRef = doc(db, 'instructors', id);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return { ...docSnap.data(), id: docSnap.id } as Instructor;
    } else {
      console.log("No such instructor document!");
      return null;
    }
  } catch (error) {
    console.error("Error fetching instructor by ID: ", error);
    return null;
  }
}
