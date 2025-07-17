// src/lib/courseService.ts
import { db } from './firebase';
import { collection, getDocs, doc, getDoc, query, where, addDoc, updateDoc } from 'firebase/firestore';
import type { Course, CourseDocument, Instructor } from './types';
import { getInstructorById } from './instructorService';

// Helper to convert Firestore doc to Course type
async function docToCourse(doc: any): Promise<Course | null> {
  const data = doc.data() as CourseDocument;
  
  if (!data.instructor || !data.instructor.id) {
    console.warn(`Course with ID ${doc.id} is missing an instructor reference. Skipping.`);
    return null;
  }

  const instructor = await getInstructorById(data.instructor.id) as Instructor;

  if (!instructor) {
    console.warn(`Instructor with ID ${data.instructor.id} not found for course ${doc.id}. Skipping.`);
    return null;
  }
  
  return {
    id: doc.id,
    ...data,
    instructor: instructor,
    instructorId: data.instructor.id,
  };
}

// This is an async function to mimic a real API call.
export async function getAllCourses(): Promise<Course[]> {
  const coursesCol = collection(db, 'courses');
  const courseSnapshot = await getDocs(coursesCol);
  const coursePromises = courseSnapshot.docs.map(docToCourse);
  const courseList = (await Promise.all(coursePromises)).filter(Boolean) as Course[];
  return courseList;
}

export async function getCourseById(id: string): Promise<Course | null> {
  const courseDocRef = doc(db, 'courses', id);
  const courseSnap = await getDoc(courseDocRef);

  if (courseSnap.exists()) {
    return await docToCourse(courseSnap);
  } else {
    return null;
  }
}

export async function getCoursesByInstructor(instructorId: string): Promise<Course[]> {
    const q = query(collection(db, "courses"), where("instructor.id", "==", instructorId));
    const querySnapshot = await getDocs(q);
    const coursePromises = querySnapshot.docs.map(docToCourse);
    const courseList = (await Promise.all(coursePromises)).filter(Boolean) as Course[];
    return courseList;
}

export async function createCourse(courseData: Omit<Course, 'id' | 'instructor' | 'imageUrl' | 'testimonials'>, instructor: Instructor) {
    const docData = {
        ...courseData,
        instructor: {
            id: instructor.id,
            name: instructor.name,
            avatarUrl: instructor.avatarUrl
        },
        imageUrl: `https://placehold.co/600x400.png`,
        testimonials: [],
        tags: courseData.tags.map(tag => tag.trim()),
    };
    
    // The instructorId field is not needed in the document itself, it's derived from the instructor object.
    delete (docData as any).instructorId;

    const coursesCol = collection(db, 'courses');
    const docRef = await addDoc(coursesCol, docData);
    return docRef.id;
}


export async function updateCourse(courseId: string, courseData: Partial<Omit<Course, 'id' | 'instructor'>>) {
    const courseDocRef = doc(db, 'courses', courseId);
    
    const updateData: any = { ...courseData };

    if (courseData.tags && Array.isArray(courseData.tags)) {
        updateData.tags = courseData.tags.map(tag => tag.trim());
    } else if (typeof courseData.tags === 'string') {
         updateData.tags = (courseData.tags as string).split(',').map(tag => tag.trim());
    }

    await updateDoc(courseDocRef, updateData);
}
