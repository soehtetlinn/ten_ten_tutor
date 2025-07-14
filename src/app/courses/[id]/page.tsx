
// This needs to be a client component to handle state for the calendar
'use client'; 

import { useState, useMemo } from 'react';
import { useParams } from 'next/navigation';
import { courses } from '@/lib/mock-data';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Star, MessageSquare, CalendarPlus, BookOpen, Clock, CheckCircle } from 'lucide-react';
import { format, startOfDay } from 'date-fns';
import { notFound } from 'next/navigation';
import { Calendar } from '@/components/ui/calendar';

export default function CourseDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const course = courses.find((c) => c.id === id);

  const [date, setDate] = useState<Date | undefined>(new Date());
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  // Mock data for an enrolled student
  const enrollment = {
    progress: 20, // e.g. 1 of 5 sessions booked
    bookedSessions: {
      '0': { date: '2024-07-17', time: '09:00' }
    }
  };

  if (!course) {
    notFound();
  }

  const { instructor } = course;
  
  const today = startOfDay(new Date());

  const availableSlots = useMemo(() => {
    if (date && instructor.availability) {
        return instructor.availability[format(date, 'yyyy-MM-dd')] || [];
    }
    return [];
  }, [date, instructor.availability]);


  const handleDateSelect = (selectedDate: Date | undefined) => {
    setDate(selectedDate);
    setSelectedTime(null);
  };
  
  const availableDays = instructor.availability ? Object.keys(instructor.availability).map(d => new Date(d)) : [];

  return (
    <div className="bg-background">
      {/* Hero Section */}
      <div className="bg-card border-b">
        <div className="container max-w-screen-xl py-8">
            <div>
                <Badge variant="secondary" className="mb-2">{course.subject}</Badge>
                <h1 className="text-3xl md:text-4xl font-bold font-headline tracking-tight">{course.title}</h1>
                <p className="mt-2 text-lg text-muted-foreground">{course.subtitle}</p>
                <div className="flex items-center mt-4 space-x-4">
                    <div className="flex items-center">
                        <Avatar className="h-10 w-10">
                            <AvatarImage src={instructor.avatarUrl} data-ai-hint="person" />
                            <AvatarFallback>{instructor.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className="ml-3">
                            <p className="font-semibold">{instructor.name}</p>
                            <p className="text-sm text-muted-foreground">Instructor</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-1 text-amber-400">
                        <Star className="w-5 h-5 fill-current" />
                        <span className="font-bold text-foreground text-lg">{instructor.rating}</span>
                    </div>
                </div>
            </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container max-w-screen-xl py-12">
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
             <Card>
                <CardHeader><CardTitle className="font-headline flex items-center"><CalendarPlus className="mr-2 h-5 w-5"/> Schedule Your Sessions</CardTitle></CardHeader>
                <CardContent className="grid md:grid-cols-2 gap-8 items-start">
                    <div className="flex flex-col items-center">
                         <Calendar
                            mode="single"
                            selected={date}
                            onSelect={handleDateSelect}
                            disabled={(d) => d < today}
                            modifiers={{ available: availableDays }}
                            modifiersStyles={{ available: { border: "2px solid hsl(var(--primary))", borderRadius: 'var(--radius)' } }}
                            className="rounded-md border p-0"
                        />
                    </div>
                    <div>
                         {date && (
                            <div className="w-full">
                                <h4 className="font-semibold mb-3">Available times on <span className="text-primary">{format(date, 'PPP')}</span></h4>
                                {availableSlots.length > 0 ? (
                                <div className="grid grid-cols-3 gap-2">
                                    {availableSlots.map(time => (
                                    <Button 
                                        key={time} 
                                        variant={selectedTime === time ? "default" : "outline"}
                                        onClick={() => setSelectedTime(time)}
                                    >
                                        {time}
                                    </Button>
                                    ))}
                                </div>
                                ) : (
                                <p className="text-center text-sm text-muted-foreground bg-secondary p-4 rounded-md">No available slots on this day.</p>
                                )}
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader><CardTitle className="font-headline">Session Plan & Booking</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                    {course.sessionPlan.map((session, index) => {
                        const bookedSession = (enrollment.bookedSessions as any)[index];
                        return (
                            <div key={index} className="flex items-center justify-between p-4 border rounded-lg bg-card hover:bg-secondary/50 transition-colors">
                               <div>
                                 <h3 className="font-semibold">{`Session ${index+1}: ${session.title}`}</h3>
                                 <p className="text-sm text-muted-foreground mt-1">{session.description}</p>
                               </div>
                               {bookedSession ? (
                                   <div className="flex items-center text-green-600 dark:text-green-400">
                                    <CheckCircle className="mr-2 h-5 w-5"/>
                                    <span className="font-semibold text-sm text-right">Booked for<br/>{format(new Date(bookedSession.date), 'MMM dd')} at {bookedSession.time}</span>
                                   </div>
                               ) : (
                                    <Button disabled={!selectedTime}>
                                        Book Session
                                    </Button>
                               )}
                            </div>
                        )
                    })}
                </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              <Card>
                  <CardHeader>
                      <CardTitle className="font-headline">Your Progress</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                      <div>
                          <div className="flex justify-between items-center mb-1">
                              <p className="text-sm text-muted-foreground">1 of {course.sessionPlan.length} sessions booked</p>
                              <p className="text-sm font-semibold">{enrollment.progress}%</p>
                          </div>
                          <Progress value={enrollment.progress} className="h-2" />
                      </div>
                      <Button size="lg" className="w-full">
                          <MessageSquare className="mr-2 h-4 w-4" /> Message Instructor
                      </Button>
                  </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
