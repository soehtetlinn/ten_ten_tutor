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
const studentId = 'student_1';
const instructorSamples = [
  {
    id: '1',
    name: 'Dr. Aung Kyaw',
    avatarUrl: 'https://placehold.co/100x100.png',
  },
  {
    id: '2',
    name: 'Ma Thida',
    avatarUrl: 'https://placehold.co/100x100.png',
  },
]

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
