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

import type { Instructor, Course } from './types';

export const instructors: Instructor[] = [
  {
    id: '1',
    name: 'Dr. Aung Kyaw',
    avatarUrl: 'https://placehold.co/100x100.png',
    bio: 'Experienced SAT Math tutor with a PhD in Physics. Helping students achieve their dream scores for over 10 years. My teaching philosophy is centered on building a strong conceptual foundation, followed by rigorous practice. I believe in personalizing my approach to fit each student\'s unique learning style and pace.',
    rating: 4.9,
    reviews: 120,
    subjects: ['SAT Math', 'IGCSE Physics', 'Calculus'],
    qualifications: ['PhD in Physics', '10+ years of tutoring experience'],
    availability: {
      "2024-08-15": ["09:00", "11:00", "14:00"],
      "2024-08-16": ["10:00", "12:00"],
    }
  },
  {
    id: '2',
    name: 'Ma Thida',
    avatarUrl: 'https://placehold.co/100x100.png',
    bio: 'Certified IELTS instructor specializing in Writing and Speaking modules. My students consistently score 7.0 and above. I focus on providing actionable feedback and practical strategies that students can apply on exam day. My goal is to build your confidence and help you communicate effectively in English.',
    rating: 4.8,
    reviews: 95,
    subjects: ['IELTS', 'Business English', 'Academic Writing'],
    qualifications: ['CELTA Certified', 'MA in Applied Linguistics'],
    availability: {
      "2024-08-18": ["13:00", "15:00", "17:00"],
    }
  },
];

export const courses: Course[] = [
  {
    id: '1',
    title: 'SAT Math Masterclass',
    subtitle: 'Comprehensive preparation for the SAT Math section.',
    instructor: instructors[0],
    imageUrl: 'https://placehold.co/600x400.png',
    priceUSD: 100,
    priceMMK: 300000,
    format: '1-on-1 Course',
    subject: 'Test Prep',
    tags: ['SAT', 'Math', 'Advanced'],
    sessionPlan: [
      { title: 'Session 1: Heart of Algebra', description: 'Mastering linear equations and systems.' },
    ],
    description: 'This goal-based course provides intensive practice for the SAT Math section.',
    testimonials: [
      { quote: 'Dr. Aung Kyaw made complex math problems seem easy.', studentName: 'Myat Thu' }
    ]
  },
];
