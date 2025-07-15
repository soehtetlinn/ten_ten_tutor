// src/lib/courseService.ts
import { courses, instructors } from './mock-data';
import type { Course } from './types';
import { getInstructorById } from './instructorService';

// This is an async function to mimic a real API call.
export async function getAllCourses(): Promise<Course[]> {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500));
  return courses;
}


export async function getCourseById(id: string): Promise<Course | null> {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500));
  const course = courses.find((c) => c.id === id);
  return course || null;
}

export async function getCoursesByInstructor(instructorId: string): Promise<Course[]> {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500));
  const instructorCourses = courses.filter(course => course.instructor.id === instructorId);
  return instructorCourses;
}
