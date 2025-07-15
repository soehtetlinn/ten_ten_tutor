// src/app/teachers/[id]/page.tsx
'use client';
import { useState, useMemo } from 'react';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import { instructors, courses } from '@/lib/mock-data';
import CourseCard from '@/components/course-card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import { Star, Award, BookOpen, Clock } from 'lucide-react';
import { format, startOfDay, parseISO } from 'date-fns';

export default function TeacherProfilePage({ params }: { params: { id: string } }) {
  const { id } = params;
  const instructor = useMemo(() => instructors.find((i) => i.id === id), [id]);
  const instructorCourses = useMemo(() => courses.filter((c) => c.instructor.id === id), [id]);
  
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  if (!instructor) {
    notFound();
  }
  
  const today = startOfDay(new Date());

  const availableDays = useMemo(() => {
    if (!instructor.availability) return [];
    return Object.keys(instructor.availability).map(dateStr => parseISO(dateStr));
  }, [instructor.availability]);
  
  const availableSlots = useMemo(() => {
    if (!date || !instructor.availability) return [];
    const dateKey = format(date, 'yyyy-MM-dd');
    return instructor.availability[dateKey] || [];
  }, [date, instructor.availability]);

  const handleDateSelect = (selectedDate: Date | undefined) => {
    setDate(selectedDate);
    setSelectedTime(null);
  };

  return (
    <div className="bg-secondary/50">
      <div className="container max-w-screen-xl py-12 md:py-20">
        <div className="grid lg:grid-cols-3 gap-12">
          {/* Left Column - Main Content */}
          <div className="lg:col-span-2 space-y-12">
            <Card>
              <CardContent className="pt-8">
                <div className="flex flex-col sm:flex-row items-start gap-6">
                  <Avatar className="h-32 w-32 shadow-lg">
                    <AvatarImage src={instructor.avatarUrl} data-ai-hint="person portrait" />
                    <AvatarFallback>{instructor.name.substring(0, 2)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <h1 className="text-4xl font-bold font-headline">{instructor.name}</h1>
                    <div className="flex items-center gap-4 mt-2">
                        <div className="flex items-center gap-1 text-amber-400">
                            <Star className="w-5 h-5 fill-current" />
                            <span className="font-bold text-foreground text-lg">{instructor.rating}</span>
                            <span className="text-sm text-muted-foreground">({instructor.reviews} reviews)</span>
                        </div>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-4">
                      {instructor.subjects.map((subject) => (
                        <Badge key={subject} variant="secondary">{subject}</Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="font-headline flex items-center gap-2"><BookOpen size={24} /> About Me</CardTitle></CardHeader>
              <CardContent>
                <p className="text-muted-foreground whitespace-pre-wrap">{instructor.bio}</p>
                <h4 className="font-semibold mt-6 mb-3 flex items-center gap-2"><Award size={20} /> Qualifications</h4>
                <ul className="list-disc list-inside text-muted-foreground space-y-1">
                  {instructor.qualifications.map(q => <li key={q}>{q}</li>)}
                </ul>
              </CardContent>
            </Card>

            {instructorCourses.length > 0 && (
                <Card>
                    <CardHeader><CardTitle className="font-headline">Courses Taught</CardTitle></CardHeader>
                    <CardContent className="grid sm:grid-cols-2 gap-6">
                        {instructorCourses.map(course => (
                            <CourseCard key={course.id} course={course} />
                        ))}
                    </CardContent>
                </Card>
            )}

          </div>

          {/* Right Column - Availability & Booking */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle className="font-headline flex items-center gap-2">
                  <Clock size={24} /> Availability
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col items-center">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={handleDateSelect}
                  disabled={(d) => d < today}
                  modifiers={{ available: availableDays }}
                  modifiersStyles={{ available: { border: "2px solid hsl(var(--primary))", borderRadius: 'var(--radius)' } }}
                  className="rounded-md border p-0"
                />
                
                {date && (
                  <div className="mt-4 w-full">
                    <h4 className="text-center font-semibold mb-2">Available times on {format(date, 'PPP')}</h4>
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
                      <p className="text-center text-sm text-muted-foreground">No available slots on this day.</p>
                    )}
                  </div>
                )}
                
                <Button size="lg" className="w-full mt-6" disabled={!selectedTime}>
                    Book a Session
                </Button>
                <p className="text-xs text-muted-foreground mt-2 text-center">You won't be charged yet</p>

              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
