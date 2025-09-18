// src/lib/instructorService.ts
import { db, storage } from './firebase';
import { collection, getDocs, doc, getDoc, updateDoc, setDoc, deleteDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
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

export async function updateInstructorProfile(id: string, data: Partial<Omit<Instructor, 'id' | 'email'>>) {
    const instructorDocRef = doc(db, 'instructors', id);
    await updateDoc(instructorDocRef, data);
}

// This type is used by the server action.
export type InstructorProfileData = {
    name: string;
    email: string;
    bio: string;
    subjects: string[];
    qualifications: string[];
}

/**
 * Uploads a new avatar for an instructor, updates their profile, and returns the new URL.
 * @param instructorId The UID of the instructor.
 * @param file The image file to upload.
 * @returns The public URL of the uploaded image.
 */
export async function uploadInstructorAvatar(instructorId: string, file: File): Promise<string> {
    if (!instructorId || !file) {
        throw new Error("Instructor ID and file are required for upload.");
    }
    
    // Create a storage reference
    const filePath = `avatars/${instructorId}/${file.name}`;
    const storageRef = ref(storage, filePath);

    // Upload the file
    const uploadResult = await uploadBytes(storageRef, file);

    // Get the download URL
    const downloadURL = await getDownloadURL(uploadResult.ref);

    // Update the instructor's profile in Firestore
    const instructorDocRef = doc(db, 'instructors', instructorId);
    await updateDoc(instructorDocRef, {
        avatarUrl: downloadURL,
    });
    
    return downloadURL;
}
