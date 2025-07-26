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

export type PricingTier = {
  sessions: number;
  priceUSD: number;
  priceMMK: number;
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
  format: '1-on-1 Course' | 'Tutoring Bundle' | 'Group Course';
  schedule?: CourseSchedule;
  category: string; 
  department: string; 
  subjectLvl: string; 
  sessionPlan: { title: string; description: string }[];
  description: string;
  whatYouWillLearn?: string[];
  reviews: Review[];
  averageRating: number;
  reviewCount: number;
};
