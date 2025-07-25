// src/lib/courseService.ts
import { db } from './firebase';
import { collection, getDocs, doc, getDoc, query, where, addDoc, updateDoc, getDocsFromCache, deleteDoc, arrayUnion } from 'firebase/firestore';
import type { Course, CourseDocument, Instructor, Review } from './types';
import { getInstructorById } from './instructorService';
import { sendNewCourseNotification } from './notificationService';

// Helper to convert Firestore doc to Course type
async function docToCourse(doc: any): Promise<Course> {
  const data = doc.data() as CourseDocument;
  
  // The full instructor object is now considered optional and can be populated when needed.
  // For card displays, the data within the course document is sufficient.
  return {
    id: doc.id,
    ...data,
    instructor: {
      id: data.instructor?.id || '',
      name: data.instructor?.name || 'Unknown Instructor',
      avatarUrl: data.instructor?.avatarUrl || 'https://placehold.co/100x100.png',
      // Add default values for properties not stored in the course document
      bio: '',
      rating: 0,
      reviews: 0,
      subjects: [],
      qualifications: [],
    },
    instructorId: data.instructor?.id,
    // Provide default values for new review fields if they don't exist in Firestore
    reviews: data.reviews || [],
    averageRating: data.averageRating || 0,
    reviewCount: data.reviewCount || 0,
  };
}


// This is an async function to mimic a real API call.
export async function getAllCourses(): Promise<Course[]> {
  const coursesCol = collection(db, 'courses');
  const courseSnapshot = await getDocs(coursesCol);
  const coursePromises = courseSnapshot.docs.map(docToCourse);
  const courseList = await Promise.all(coursePromises);
  return courseList;
}

export async function getCourseById(id: string): Promise<Course | null> {
  const courseDocRef = doc(db, 'courses', id);
  const courseSnap = await getDoc(courseDocRef);

  if (courseSnap.exists()) {
    const courseData = await docToCourse(courseSnap);
    
    // For the detail page, we want the full instructor profile, but only if the ID exists.
    if (courseData.instructorId) {
        const fullInstructor = await getInstructorById(courseData.instructorId);
        if(fullInstructor) {
            courseData.instructor = fullInstructor;
        } else {
            console.warn(`Instructor with ID ${courseData.instructorId} not found for course ${id}. Using fallback data.`);
        }
    } else {
        console.warn(`Course ${id} is missing an instructor ID. Using fallback data.`);
    }

    return courseData;
  } else {
    return null;
  }
}

export async function getCoursesByIds(ids: string[]): Promise<Course[]> {
  if (!ids || ids.length === 0) {
    return [];
  }
  const q = query(collection(db, 'courses'), where('__name__', 'in', ids));
  const querySnapshot = await getDocs(q);
  const courses = await Promise.all(querySnapshot.docs.map(docToCourse));
  return courses;
}

export async function getCoursesByInstructor(instructorId: string): Promise<Course[]> {
    if (!instructorId) return [];
    const q = query(collection(db, "courses"), where("instructor.id", "==", instructorId));
    const querySnapshot = await getDocs(q);
    const coursePromises = querySnapshot.docs.map(docToCourse);
    const courseList = await Promise.all(coursePromises);
    return courseList;
}

// The type for courseData now includes instructorId
export async function createCourse(courseData: Partial<Course> & { instructorId?: string }, instructor: Instructor) {
    const docData = {
        ...courseData,
        instructor: {
            id: instructor.id,
            name: instructor.name,
            avatarUrl: instructor.avatarUrl
        },
        imageUrl: `https://placehold.co/600x400.png`,
        reviews: [],
        averageRating: 0,
        reviewCount: 0,
        tags: Array.isArray(courseData.tags) ? courseData.tags.map(tag => tag.trim()) : [],
        // Ensure learningObjectives is not undefined
        learningObjectives: (courseData as any).learningObjectives || '',
    };
    
    // Remove the old subject field if it exists
    delete (docData as any).subject;

    const coursesCol = collection(db, 'courses');
    const docRef = await addDoc(coursesCol, docData);

    // After successfully creating the course, send notifications
    // This is a "fire-and-forget" call; we don't need to wait for it to complete
    // to return the course ID to the user.
    sendNewCourseNotification(instructor.id, docData.title!, docRef.id);

    return docRef.id;
}


export async function updateCourse(courseId: string, courseData: Partial<Omit<Course, 'id' | 'instructor'>>) {
    const courseDocRef = doc(db, 'courses', courseId);
    
    // If we're updating reviews, we need to recalculate the average and count
    if (courseData.reviews && (courseData.reviews as any)[0].studentId) {
        const docSnap = await getDoc(courseDocRef);
        const existingData = docSnap.data() as Course;
        const newReview = (courseData.reviews as any as Review[])[0]; // arrayUnion passes the new item in an array
        
        const existingReviews: Review[] = existingData.reviews || [];
        
        const allReviews = [...existingReviews, newReview];

        const newReviewCount = allReviews.length;
        const totalRating = allReviews.reduce((sum, review) => sum + review.rating, 0);
        const newAverageRating = newReviewCount > 0 ? totalRating / newReviewCount : 0;
        
        await updateDoc(courseDocRef, {
            reviews: arrayUnion(newReview),
            reviewCount: newReviewCount,
            averageRating: newAverageRating,
        });

    } else {
        const updateData: any = { ...courseData };

        if (courseData.tags && Array.isArray(courseData.tags)) {
            updateData.tags = courseData.tags.map(tag => tag.trim());
        } else if (typeof courseData.tags === 'string') {
            updateData.tags = (courseData.tags as string).split(',').map(tag => tag.trim());
        }

        await updateDoc(courseDocRef, updateData);
    }
}


export async function deleteCourse(id: string): Promise<void> {
  const courseDocRef = doc(db, 'courses', id);
  await deleteDoc(courseDocRef);
}
