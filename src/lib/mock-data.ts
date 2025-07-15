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
      { title: 'Session 2: Problem Solving and Data Analysis', description: 'Working with rates, ratios, and percentages.' },
      { title: 'Session 3: Passport to Advanced Math', description: 'Exploring the structure of expressions and functions.' },
    ],
    description: 'This goal-based course provides intensive practice for the SAT Math section, covering all major topics from Heart of Algebra to Passport to Advanced Math. Each session includes targeted lessons and practice problems.',
    testimonials: [
      { quote: 'Dr. Aung Kyaw made complex math problems seem easy.', studentName: 'Myat Thu' }
    ]
  },
  {
    id: '2',
    title: 'IELTS Writing Boost',
    subtitle: 'Master Task 1 and Task 2 for a higher band score.',
    instructor: instructors[1],
    imageUrl: 'https://placehold.co/600x400.png',
    priceUSD: 120,
    priceMMK: 360000,
    format: '1-on-1 Course',
    subject: 'Test Prep',
    tags: ['IELTS', 'Writing', 'English'],
    sessionPlan: [
      { title: 'Session 1: Understanding Task 1 (Academic)', description: 'Analyzing charts, graphs, and diagrams effectively.' },
      { title: 'Session 2: Structuring Task 2 Essays', description: 'Developing strong arguments and clear paragraphing.' },
      { title: 'Session 3: Advanced Vocabulary and Grammar', description: 'Enhancing lexical resource and grammatical range.' },
    ],
    description: 'This course is designed to elevate your IELTS Writing score. You will learn the key strategies for both Task 1 and Task 2, focusing on structure, vocabulary, and grammar to meet the examiners\' criteria.',
    testimonials: [
      { quote: 'Ma Thida\'s feedback was incredibly detailed. I finally understood what IELTS examiners are looking for.', studentName: 'Thiri' }
    ]
  },
];
