// src/lib/types.ts

// This type is used for data coming from Firestore, which won't have the full nested instructor object initially.
export type CourseDocument = Omit<Course, 'instructor'> & {
  instructor: {
    id: string;
    name: string;
    avatarUrl: string;
  };
};

export type Department = {
  name: string;
  subjectLvlLabel: 'Subject' | 'Level';
  subjectLvlOptions: string[];
};

export type CourseCategory = {
  id: string; // This will be the Firestore document ID
  name: string;
  departments: Department[];
};

export type Student = {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  learningGoals?: string;
  timezone: string;
  fcmToken?: string;
  userType?: 'student' | 'instructor';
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
  subscribers?: string[];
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

export type PricingTier = {
  sessions: number;
  priceUSD: number;
  priceMMK: number;
};

export type CostSplit = {
  enabled: boolean;
  maxStudents: number;
  extraFeePerStudent?: number;
};

export type Course = {
  id: string;
  title: string;
  subtitle: string;
  instructorId: string; 
  instructor: Instructor; // This is populated with full data on detail pages, and basic data on list pages.
  imageUrl: string;
  priceUSD: number; // This will be deprecated for bundles but kept for 1-on-1 and group classes for now
  priceMMK: number; // This will be deprecated for bundles but kept for 1-on-1 and group classes for now
  pricingTiers?: PricingTier[];
  costSplit?: CostSplit;
  depositAmountUSD?: number;
  format: 'Private Class' | 'Tutoring Bundle' | 'Group Course';
  schedule?: CourseSchedule;
  category: string; 
  department: string; 
  subjectLvl: string; 
  tags: string[];
  sessionPlan: { title: string; description: string }[];
  description: string;
  reviews: Review[];
  averageRating: number;
  reviewCount: number;
};

export type Event = {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  date: string; // ISO string
  type: 'Virtual' | 'In-Person';
  cost: 'Free' | 'Paid';
  price?: number;
  location?: string;
  virtualLink?: string;
  host: {
    name: string;
    id?: string;
  };
  category: string;
  relatedCourses?: string[];
};


export type Conversation = {
    id: string;
    participants: string[];
    lastMessage: string;
    lastMessageTimestamp: string;
};

export type Message = {
    id: string;
    conversationId: string;
    senderId: string;
    content: string;
    timestamp: string;
};

// Types for Student Dashboard Course Management
export type SessionBooking = {
  [sessionId: number]: {
      date: Date;
      time: string;
      status: 'pending' | 'confirmed';
  }
}

export type RawAppointment = {
  id: number;
  courseId: string;
  courseTitle: string;
  studentId: string;
  studentName: string;
  studentAvatar: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  status: 'pending' | 'confirmed' | 'declined';
  studentTimezone: string;
}
