// src/lib/studentService.ts
import { db } from './firebase';
import { doc, getDoc, setDoc, updateDoc, serverTimestamp, FieldValue } from 'firebase/firestore';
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

export async function createStudent(uid: string, data: { name: string; email: string; }) {
    const studentDocRef = doc(db, 'students', uid);
    
    const newStudentData: Omit<Student, 'id'> = {
        name: data.name,
        email: data.email,
        avatarUrl: `https://placehold.co/100x100.png`,
        learningGoals: "",
        timezone: 'Asia/Yangon',
        fcmToken: "",
    };

    await setDoc(studentDocRef, newStudentData);
}

export async function updateStudentProfile(id: string, data: Partial<Omit<Student, 'id' | 'email'>>) {
    const studentDocRef = doc(db, 'students', id);
    // This allows us to update the fcmToken without overwriting other fields
    const updateData: { [key: string]: any } = { ...data };
    if ('fcmToken' in data) {
        updateData.fcmToken = data.fcmToken;
    }
    await updateDoc(studentDocRef, updateData);
}
