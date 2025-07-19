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

import type { Instructor, Course, Conversation, Message, Event } from './types';

export const instructors: Instructor[] = [];
export const courses: Course[] = [];


// MOCK CHAT DATA
// This is no longer used and will be replaced with live data later.
export const conversations: Conversation[] = [];
export const messages: {[key: string]: Message[]} = {};


// MOCK EVENT DATA
export const events: Event[] = [
  {
    id: 'event-1',
    title: 'Study in the USA Seminar',
    description: 'Learn all about applying to US universities, from choosing the right school to writing your application essay. Hosted by EducationUSA experts.',
    imageUrl: 'https://placehold.co/600x400.png',
    date: '2024-09-21T07:30:00.000Z', // This is 2:00 PM in MMT (UTC+6:30)
    type: 'Virtual',
    cost: 'Free',
    virtualLink: 'https://meet.google.com/xyz-abc-def',
    host: {
      name: 'EducationUSA',
    },
    category: 'Study Abroad',
    relatedCourses: [],
  },
  {
    id: 'event-2',
    title: 'IELTS Speaking Practice Workshop',
    description: 'Join our interactive workshop to practice your IELTS speaking skills with a certified instructor. Get personalized feedback and tips to boost your score.',
    imageUrl: 'https://placehold.co/600x400.png',
    date: '2024-10-05T10:30:00.000Z', // 5:00 PM in MMT
    type: 'In-Person',
    cost: 'Paid',
    price: 15,
    location: 'Inspire-U Coworking Space, Yangon',
    host: {
      name: 'Ma Thida',
      id: '2', // Assuming Ma Thida is an instructor with ID '2'
    },
    category: 'Test Prep',
    relatedCourses: ['2'],
  },
  {
    id: 'event-3',
    title: 'Tech Career Networking Night',
    description: 'Meet with professionals from top tech companies, learn about career paths, and expand your professional network. Light refreshments will be served.',
    imageUrl: 'https://placehold.co/600x400.png',
    date: '2024-10-12T11:30:00.000Z', // 6:00 PM in MMT
    type: 'In-Person',
    cost: 'Free',
    location: 'Phandeeyar Accelerator, Yangon',
    host: {
      name: 'Phandeeyar',
    },
    category: 'Networking',
  },
];
