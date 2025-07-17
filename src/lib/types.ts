// This type is used for data coming from Firestore, which won't have the full nested instructor object initially.
export type CourseDocument = Omit<Course, 'instructor'> & {
  instructor: {
    id: string;
    name: string;
    avatarUrl: string;
  };
};

export type Student = {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  learningGoals?: string;
  timezone?: string;
}

export type Instructor = {
  id: string;
  name: string;
  avatarUrl: string;
  bio: string;
  rating: number;
  reviews: number;
  subjects: string[];
  qualifications: string[];
  availability?: {
    [key: string]: string[]; // e.g. { "2024-08-15": ["09:00", "11:00", "14:00"] }
  };
};

export type Course = {
  id: string;
  title: string;
  subtitle: string;
  instructorId: string; // Changed from Instructor object to just the ID
  instructor: Instructor; // This will be populated after fetching
  imageUrl: string;
  priceUSD: number;
  priceMMK: number;
  format: '1-on-1 Course' | 'Tutoring Bundle' | 'Group Course';
  subject: string;
  tags: string[];
  sessionPlan: { title: string; description: string }[];
  description: string;
  testimonials: { quote: string; studentName: string; }[];
};

export type Conversation = {
    id: string;
    participants: string[]; // array of user IDs
    lastMessage: string;
    lastMessageTimestamp: string;
}

export type Message = {
    id: string;
    conversationId: string;
    senderId: string;
    content: string;
    timestamp: string;
}
