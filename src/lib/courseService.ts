// src/lib/courseService.ts
import { db } from './firebase';
import { collection, getDocs, doc, getDoc, query, where } from 'firebase/firestore';
import type { Course, CourseDocument } from './types';
import { getInstructorById } from './instructorService';

const coursesCollection = collection(db, 'courses');

export async function getAllCourses(): Promise<Course[]> {
  try {
    const snapshot = await getDocs(coursesCollection);
    const courses: Course[] = await Promise.all(snapshot.docs.map(async (doc) => {
      const courseData = doc.data() as CourseDocument;
      
      // The instructor is stored as a reference object in the course document
      if (!courseData.instructor || !courseData.instructor.id) {
          console.warn(`Course ${doc.id} is missing instructor information.`);
          return null;
      }
      const instructor = await getInstructorById(courseData.instructor.id);

      if (!instructor) {
        // Handle case where instructor might not be found, though this shouldn't happen in clean data
        console.warn(`Instructor with id ${courseData.instructor.id} not found for course ${doc.id}`);
        return null;
      }
      
      return {
        ...courseData,
        id: doc.id,
        instructor: instructor,
      };
    }));
    
    // Filter out any courses where the instructor wasn't found
    return courses.filter((course): course is Course => course !== null);
  } catch (error) {
    console.error("Error fetching courses: ", error);
    return [];
  }
}


export async function getCourseById(id: string): Promise<Course | null> {
  if (!id) {
    console.error("getCourseById called with no ID.");
    return null;
  }
  try {
    const courseDocRef = doc(db, 'courses', id);
    const docSnap = await getDoc(courseDocRef);

    if (!docSnap.exists()) {
      console.log("No such course document!");
      return null;
    }

    const courseData = docSnap.data() as CourseDocument;
    
    // The instructor is stored as a reference object
    if (!courseData.instructor || !courseData.instructor.id) {
        console.warn(`Course ${id} is missing instructor information.`);
        return null;
    }
    const instructor = await getInstructorById(courseData.instructor.id);
    
    if (!instructor) {
        // This case should be handled gracefully, maybe the instructor was deleted.
        console.warn(`Instructor with id ${courseData.instructor.id} not found for course ${id}`);
        return null;
    }

    return {
      ...courseData,
      id: docSnap.id,
      instructor,
    };
  } catch (error) {
    console.error("Error fetching course by ID: ", error);
    return null;
  }
}

export async function getCoursesByInstructor(instructorId: string): Promise<Course[]> {
   if (!instructorId) {
    console.error("getCoursesByInstructor called with no instructorId.");
    return [];
   }
   try {
    const q = query(coursesCollection, where("instructor.id", "==", instructorId));
    const snapshot = await getDocs(q);
    
    if (snapshot.empty) {
        return [];
    }

    // Since we know the instructor, we can fetch their data once
    const instructor = await getInstructorById(instructorId);
    if (!instructor) {
        return [];
    }

    const courses: Course[] = snapshot.docs.map(doc => {
      const courseData = doc.data() as CourseDocument;
      return {
        ...courseData,
        id: doc.id,
        instructor: instructor,
      };
    });
    
    return courses;
  } catch (error) {
    console.error(`Error fetching courses for instructor ${instructorId}: `, error);
    return [];
  }
}
