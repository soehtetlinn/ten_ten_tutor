import type { Instructor, Course } from './types';

export const instructors: Instructor[] = [
  {
    id: '1',
    name: 'Dr. Aung Kyaw',
    avatarUrl: 'https://placehold.co/100x100.png',
    bio: 'Experienced SAT Math tutor with a PhD in Physics. Helping students achieve their dream scores for over 10 years.',
    rating: 4.9,
    reviews: 120,
    subjects: ['SAT Math', 'IGCSE Physics', 'Calculus'],
    qualifications: ['PhD in Physics', '10+ years of tutoring experience'],
  },
  {
    id: '2',
    name: 'Ma Thida',
    avatarUrl: 'https://placehold.co/100x100.png',
    bio: 'Certified IELTS instructor specializing in Writing and Speaking modules. My students consistently score 7.0 and above.',
    rating: 4.8,
    reviews: 95,
    subjects: ['IELTS', 'Business English', 'Academic Writing'],
    qualifications: ['CELTA Certified', 'MA in Applied Linguistics'],
  },
  {
    id: '3',
    name: 'Ko Zayar',
    avatarUrl: 'https://placehold.co/100x100.png',
    bio: 'HSK and Chinese language expert. I make learning Mandarin fun and effective, from beginner to advanced levels.',
    rating: 5.0,
    reviews: 88,
    subjects: ['HSK Prep', 'Conversational Chinese', 'Burmese for Foreigners'],
    qualifications: ['HSK Level 6', 'Native Mandarin Speaker'],
  }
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
      { title: 'Session 2: Problem Solving and Data Analysis', description: 'Ratios, percentages, and data interpretation.' },
      { title: 'Session 3-4: Passport to Advanced Math', description: 'Deep dive into complex equations.' },
      { title: 'Session 5: Additional Topics in Math', description: 'Geometry, trigonometry, and complex numbers.' },
      { title: 'Session 6: Full Practice Test Review', description: 'Strategy and time management.' },
    ],
    description: 'This goal-based course provides intensive practice for the SAT Math section. Over 10 sessions, you will work one-on-one with Dr. Aung Kyaw to identify your weaknesses, master key concepts, and learn test-taking strategies to boost your score. The course is structured to cover all major topics tested on the SAT, from Heart of Algebra to Advanced Math.',
    testimonials: [
      { quote: 'Dr. Aung Kyaw made complex math problems seem easy. My score improved by 150 points!', studentName: 'Myat Thu' }
    ]
  },
  {
    id: '2',
    title: 'IELTS Writing Boost',
    subtitle: 'Achieve your target score in the IELTS Writing module.',
    instructor: instructors[1],
    imageUrl: 'https://placehold.co/600x400.png',
    priceUSD: 120,
    priceMMK: 360000,
    format: '1-on-1 Course',
    subject: 'Language',
    tags: ['IELTS', 'Writing', 'English'],
    sessionPlan: [
      { title: 'Session 1: Understanding Task 1', description: 'Analyzing charts, graphs, and diagrams.' },
      { title: 'Session 2: Mastering Task 2', description: 'Structuring essays and developing arguments.' },
      { title: 'Session 3: Vocabulary for High Scores', description: 'Using academic and topic-specific language.' },
      { title: 'Session 4: Advanced Grammar Structures', description: 'Complex sentences and punctuation.' },
      { title: 'Session 5: Timed Practice & Feedback', description: 'Simulating exam conditions and getting expert feedback.' },
    ],
    description: 'Struggling with IELTS Writing? This focused 1-on-1 course is designed to elevate your writing skills. With Ma Thida, you will learn how to structure your essays, use advanced vocabulary and grammar, and effectively address both Task 1 and Task 2. Get personalized feedback and strategies to achieve a band score of 7.0 or higher.',
    testimonials: [
        { quote: 'Ma Thida\'s feedback was incredibly detailed. I finally understood what examiners are looking for.', studentName: 'Thiri' }
    ]
  },
  {
    id: '3',
    title: 'Flexible Tutoring Bundle',
    subtitle: 'Get help with homework, exam prep, or specific topics.',
    instructor: instructors[2],
    imageUrl: 'https://placehold.co/600x400.png',
    priceUSD: 95, // for 8 sessions
    priceMMK: 285000,
    format: 'Tutoring Bundle',
    subject: 'General',
    tags: ['Flexible', 'Tutoring', 'HSK'],
    sessionPlan: [
        { title: 'Flexible Sessions', description: 'Book sessions as you need them. Use them for homework help, exam revision, or to clarify difficult concepts. Available for any subject taught by the instructor.' },
    ],
    description: 'Need flexible academic support? Our tutoring bundles allow you to book sessions as you need them. Whether you\'re cramming for an exam, stuck on a homework assignment, or want to review a specific topic, our instructors are here to help. This bundle includes 8 one-hour sessions that you can schedule at your convenience.',
    testimonials: []
  },
  {
    id: '4',
    title: 'Beginner Chinese (HSK 1)',
    subtitle: 'Start your journey to fluency in Mandarin Chinese.',
    instructor: instructors[2],
    imageUrl: 'https://placehold.co/600x400.png',
    priceUSD: 150,
    priceMMK: 450000,
    format: 'Group Course',
    subject: 'Language',
    tags: ['Chinese', 'HSK', 'Beginner'],
     sessionPlan: [
        { title: 'Session 1: Pinyin and Tones', description: 'Mastering the sounds of Mandarin.' },
        { title: 'Session 2: Greetings and Introductions', description: 'Learning basic conversational phrases.' },
        { title: 'Session 3: Talking about Family', description: 'Vocabulary for family members and occupations.' },
        { title: 'Session 4: Numbers, Dates, and Time', description: 'Essential skills for daily life.' },
        { title: 'Session 5: Ordering Food', description: 'Navigating a Chinese restaurant.' },
    ],
    description: 'This is a group course for beginners who want to learn Mandarin Chinese. This feature is coming soon! You will be able to invite friends and split the cost.',
    testimonials: []
  },
];
