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
  instructor: Instructor;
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
