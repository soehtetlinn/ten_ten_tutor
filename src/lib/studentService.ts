// src/lib/studentService.ts
import { db } from './firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import type { Student } from './types';

export async function getStudentById(id: string): Promise<Student | null> {
  if (!id) {
    console.error("getStudentById was called with a null or undefined id.");
    return null;
  }
  const studentDocRef = doc(db, 'students', id);
  const studentSnap = await getDoc(studentDocRef);

  if (studentSnap.exists()) {
    return { id: studentSnap.id, ...studentSnap.data() } as Student;
  } else {
    return null;
  }
}

export type StudentProfileData = {
    name: string;
    email: string;
}

export async function createStudent(uid: string, data: StudentProfileData) {
    const studentDocRef = doc(db, 'students', uid);
    
    const newStudentData: Omit<Student, 'id'> = {
        name: data.name,
        email: data.email,
        avatarUrl: `https://placehold.co/100x100.png?text=${data.name.charAt(0)}`,
    };

    await setDoc(studentDocRef, newStudentData);
}
