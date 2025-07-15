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

// MOCK CHAT DATA
const studentId = 'student_1';

export const conversations: Conversation[] = [
    {
        id: 'convo_1',
        participants: [studentId, '1'], // Student and Dr. Aung Kyaw
        lastMessage: "I'll send it over shortly. Thanks!",
        lastMessageTimestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString() // 5 minutes ago
    },
    {
        id: 'convo_2',
        participants: [studentId, '2'], // Student and Ma Thida
        lastMessage: "Okay, sounds good. I will review it.",
        lastMessageTimestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString() // 1 day ago
    }
];

export const messages: {[key: string]: Message[]} = {
    'convo_1': [
        {
            id: 'msg_1_1',
            conversationId: 'convo_1',
            senderId: '1', // Dr. Aung Kyaw
            content: "Hi there! I've graded your practice test. You did great on the Algebra section.",
            timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString()
        },
        {
            id: 'msg_1_2',
            conversationId: 'convo_1',
            senderId: 'student_1',
            content: "That's great to hear! Can you send me the feedback for the data analysis part?",
            timestamp: new Date(Date.now() - 10 * 60 * 1000).toISOString()
        },
        {
            id: 'msg_1_3',
            conversationId: 'convo_1',
            senderId: '1',
            content: "Of course, I'm just adding some final comments now.",
            timestamp: new Date(Date.now() - 6 * 60 * 1000).toISOString()
        },
        {
            id: 'msg_1_4',
            conversationId: 'convo_1',
            senderId: 'student_1',
            content: "I'll send it over shortly. Thanks!",
            timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString()
        },
    ],
    'convo_2': [
         {
            id: 'msg_2_1',
            conversationId: 'convo_2',
            senderId: '2', // Ma Thida
            content: "Remember to submit your Task 2 essay by this evening.",
            timestamp: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString()
        },
         {
            id: 'msg_2_2',
            conversationId: 'convo_2',
            senderId: 'student_1',
            content: "I've just submitted it through the portal. Please let me know if you received it.",
            timestamp: new Date(Date.now() - 25 * 60 * 60 * 1000).toISOString()
        },
        {
            id: 'msg_2_3',
            conversationId: 'convo_2',
            senderId: '2',
            content: "Okay, sounds good. I will review it.",
            timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
        }
    ]
}
