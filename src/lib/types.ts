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
  timezone: string;
  fcmToken?: string; // For Firebase Cloud Messaging
}

export type TimeRange = { from: string; to: string };

export type WeeklyAvailability = {
  [day: string]: TimeRange[];
};

export type DateOverride = {
  isUnavailable?: boolean;
  timeRanges?: TimeRange[];
}

export type DateOverrides = {
  [date: string]: DateOverride; // Key is 'YYYY-MM-DD'
}

export type Instructor = {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  bio: string;
  rating: number;
  reviews: number;
  subjects: string[];
  qualifications: string[];
  weeklyAvailability?: WeeklyAvailability;
  dateOverrides?: DateOverrides;
  timezone?: string;
  teachingStyle?: string;
  languages?: string[];
  introVideoUrl?: string;
  funFact?: string;
  googleCalendarUrl?: string;
  subscribers?: string[]; // Array of student UIDs
};

export type Review = {
  studentId: string;
  studentName: string;
  studentAvatar: string;
  rating: number;
  comment: string;
  createdAt: string; // ISO Date string
};

export type CourseSchedule = {
  days: string[]; // e.g., ["Monday", "Wednesday"]
  startTime: string; // e.g., "8:00 PM"
  endTime: string; // e.g., "9:00 PM"
  timeZone: string; // e.g., "MMT"
  startDate: string; // ISO Date string
  endDate: string; // ISO Date string
}

export type Course = {
  id: string;
  title: string;
  subtitle: string;
  instructorId: string; 
  instructor: Instructor; // This is populated with full data on detail pages, and basic data on list pages.
  imageUrl: string;
  priceUSD: number;
  priceMMK: number;
  format: '1-on-1 Course' | 'Tutoring Bundle' | 'Group Course';
  schedule?: CourseSchedule;
  category: string; 
  department: string; 
  subjectLvl: string; 
  tags: string[];
  sessionPlan: { title: string; description: string }[];
  description: string;
  whatYouWillLearn?: string[];
  reviews: Review[];
  averageRating: number;
  reviewCount: number;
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

export type Event = {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  date: string; // ISO string e.g., "2024-09-21T14:00:00Z"
  type: 'Virtual' | 'In-Person';
  cost: 'Free' | 'Paid';
  price?: number; // Optional price for paid events
  location?: string; // Full address for in-person events
  virtualLink?: string; // Link for virtual events
  host: {
    name: string;
    id?: string; // Optional if the host is a registered user
  };
  category: string;
  relatedCourses?: string[]; // Array of course IDs
};
