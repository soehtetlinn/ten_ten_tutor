// src/lib/mock-data.ts
// This file is now for reference purposes only.
// The application fetches data dynamically from Firebase Firestore.
// To populate your database, you can use this structure as a template for your 'instructors' and 'courses' collections.

// When creating a course document in Firestore, the 'instructor' field should be an object
// containing the instructor's id, name, and avatarUrl, like this:
// instructor: {
//   id: '1',
//   name: 'Dr. Aung Kyaw',
//   avatarUrl: 'https://placehold.co/100x100.png'
// }

import type { Instructor, Course, Conversation, Message } from './types';

export const instructors: Instructor[] = [];
export const courses: Course[] = [];


// MOCK CHAT DATA
// This is no longer used and will be replaced with live data later.
export const conversations: Conversation[] = [];
export const messages: {[key: string]: Message[]} = {};
