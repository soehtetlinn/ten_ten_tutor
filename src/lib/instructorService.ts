// src/lib/instructorService.ts
import { instructors } from './mock-data';
import type { Instructor } from './types';

// This is an async function to mimic a real API call.
export async function getAllInstructors(): Promise<Instructor[]> {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500));
  return instructors;
}

export async function getInstructorById(id: string): Promise<Instructor | null> {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500));
  const instructor = instructors.find((i) => i.id === id);
  return instructor || null;
}
