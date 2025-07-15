// src/app/student/dashboard/calendar/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { Clock, BookOpen, CalendarDays } from 'lucide-react';
import Link from 'next/link';

// Mock data for student's booked sessions
// In a real app, this would be fetched from the database for the logged-in student
type BookedSessions = Record<string, { time: string; courseId: string; courseTitle: string; instructorName: string; }[]>;


export default function CalendarPage() {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [bookedSessions, setBookedSessions] = useState<BookedSessions>({});

  useEffect(() => {
    // Generate mock data on the client side to prevent hydration errors
    const generateMockData = (): BookedSessions => ({
      [format(new Date(), 'yyyy-MM-dd')]: [
        { time: '14:00', courseId: '1', courseTitle: 'SAT Math Masterclass', instructorName: 'Dr. Aung Kyaw' },
      ],
      [format(new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd')]: [
        { time: '09:00', courseId: '2', courseTitle: 'IELTS Writing Boost', instructorName: 'Ma Thida' },
        { time: '11:00', courseId: '2', courseTitle: 'IELTS Writing Boost', instructorName: 'Ma Thida' },
      ],
      [format(new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd')]: [
        { time: '10:00', courseId: '1', courseTitle: 'SAT Math Masterclass', instructorName: 'Dr. Aung Kyaw' },
      ],
    });
    setBookedSessions(generateMockData());
  }, []);


  const bookedDays = Object.keys(bookedSessions).map(d => new Date(d));
  const selectedDaySessions = date ? bookedSessions[format(date, 'yyyy-MM-dd')] || [] : [];
  
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-headline">My Calendar</h1>
        <p className="text-muted-foreground mt-1">
          Here are your upcoming classes. Click on a highlighted day to see details.
        </p>
      </div>
      
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-2">
           <Card>
              <CardContent className="p-2 md:p-4 flex justify-center">
                 <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  modifiers={{ booked: bookedDays }}
                  modifiersStyles={{ 
                    booked: { 
                      borderColor: 'hsl(var(--primary))',
                      borderWidth: '2px',
                      borderRadius: 'var(--radius)',
                    },
                    selected: {
                      backgroundColor: 'hsl(var(--primary))',
                      color: 'hsl(var(--primary-foreground))',
                    }
                  }}
                  className="w-full max-w-md"
                />
              </CardContent>
           </Card>
        </div>
        
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline flex items-center gap-2">
                <CalendarDays size={20}/>
                Schedule for {date ? format(date, 'PPP') : '...'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {selectedDaySessions.length > 0 ? (
                <ul className="space-y-4">
                  {selectedDaySessions.map((session, index) => (
                    <li key={index} className="p-4 bg-secondary rounded-lg">
                      <div className="flex items-center gap-3 mb-2">
                        <Clock className="w-5 h-5 text-primary" />
                        <span className="font-bold text-lg">{session.time}</span>
                      </div>
                      <div className="flex items-start gap-3 text-sm">
                        <BookOpen className="w-4 h-4 mt-1 text-muted-foreground" />
                        <div>
                          <Link href={`/student/dashboard/courses/${session.courseId}`} className="font-semibold hover:underline">
                            {session.courseTitle}
                          </Link>
                          <p className="text-muted-foreground">with {session.instructorName}</p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">No classes scheduled for this day.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
