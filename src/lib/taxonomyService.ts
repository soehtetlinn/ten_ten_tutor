// src/lib/taxonomyService.ts
import { db } from './firebase';
import {
  collection,
  getDocs,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  orderBy,
  query
} from 'firebase/firestore';
import type { CourseCategory } from './types';

const TAXONOMY_COLLECTION = 'courseTaxonomy';

export async function getAllCategories(): Promise<CourseCategory[]> {
  const q = query(collection(db, TAXONOMY_COLLECTION), orderBy("name"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  } as CourseCategory));
}

export async function addCategory(category: Omit<CourseCategory, 'id'>): Promise<string> {
  const docRef = await addDoc(collection(db, TAXONOMY_COLLECTION), category);
  return docRef.id;
}

export async function updateCategory(id: string, category: Partial<Omit<CourseCategory, 'id'>>): Promise<void> {
  const docRef = doc(db, TAXONOMY_COLLECTION, id);
  await updateDoc(docRef, category);
}

export async function deleteCategory(id: string): Promise<void> {
  const docRef = doc(db, TAXONOMY_COLLECTION, id);
  await deleteDoc(docRef);
}
