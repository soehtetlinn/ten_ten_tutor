// src/app/teachers/[id]/page.tsx
'use client';
import { useState, useMemo, useEffect } from 'react';
import { notFound, useParams } from 'next/navigation';
import Image from 'next/image';
import { getInstructorById } from '@/lib/instructorService';
import { getCoursesByInstructor } from '@/lib/courseService';
import { Instructor, Course } from '@/lib/types';
import CourseCard from '@/components/course-card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import { Star, Award, BookOpen, Clock, MessageSquare, CheckCircle } from 'lucide-react';
import { format, startOfDay, parseISO } from 'date-fns';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

export default function TeacherProfilePage() {
  const params = useParams();
  const id = params.id as string;
  const [instructor, setInstructor] = useState<Instructor | null>(null);
  const [instructorCourses, setInstructorCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  
  useEffect(() => {
    if (!id) return;
    async function fetchData() {
      setIsLoading(true);
      const [fetchedInstructor, fetchedCourses] = await Promise.all([
        getInstructorById(id),
        getCoursesByInstructor(id)
      ]);
      setInstructor(fetchedInstructor);
      setInstructorCourses(fetchedCourses);
      setIsLoading(false);
    }
    fetchData();
  }, [id]);

  const today = startOfDay(new Date());

  const availableDays = useMemo(() => {
    if (!instructor?.availability) return [];
    return Object.keys(instructor.availability).map(dateStr => parseISO(dateStr));
  }, [instructor?.availability]);
  
  const availableSlots = useMemo(() => {
    if (!date || !instructor?.availability) return [];
    const dateKey = format(date, 'yyyy-MM-dd');
    return instructor.availability[dateKey] || [];
  }, [date, instructor?.availability]);

  const handleDateSelect = (selectedDate: Date | undefined) => {
    setDate(selectedDate);
    setSelectedTime(null);
  };
  
  if (isLoading) {
    return <TeacherProfileSkeleton />;
  }

  if (!instructor) {
    notFound();
  }

  return (
    <div className="bg-secondary/50">
      <div className="container max-w-screen-xl py-12 md:py-20">
        <div className="grid lg:grid-cols-3 gap-12">
          {/* Left Column - Main Content */}
          <div className="lg:col-span-2 space-y-12">
            <Card>
              <CardContent className="pt-8">
                <div className="flex flex-col sm:flex-row items-start gap-6">
                  <Avatar className="h-24 w-24 sm:h-32 sm:w-32 shadow-lg">
                    <AvatarImage src={instructor.avatarUrl} data-ai-hint="person portrait" />
                    <AvatarFallback>{instructor.name.substring(0, 2)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <h1 className="text-3xl md:text-4xl font-bold font-headline">{instructor.name}</h1>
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
                     <div className="flex flex-col sm:flex-row gap-4 mt-6">
                        <Dialog>
                            <DialogTrigger asChild>
                                <Button size="lg" className="w-full sm:w-auto">Book a Session</Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Book a Session with {instructor.name}</DialogTitle>
                                    <DialogDescription>
                                        Select an available date and time.
                                    </DialogDescription>
                                </DialogHeader>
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
                                        Confirm Booking
                                    </Button>
                                    <p className="text-xs text-muted-foreground mt-2 text-center">You won't be charged yet</p>
                                </div>
                            </DialogContent>
                        </Dialog>
                        <Button size="lg" variant="outline" className="w-full sm:w-auto">
                            <MessageSquare className="mr-2 h-4 w-4" /> Message
                        </Button>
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
                    <CardHeader><CardTitle className="font-headline">Courses by {instructor.name}</CardTitle></CardHeader>
                    <CardContent className="grid sm:grid-cols-2 gap-6">
                        {instructorCourses.map(course => (
                            <CourseCard key={course.id} course={course} />
                        ))}
                    </CardContent>
                </Card>
            )}

          </div>

          {/* Right Column - Placeholder or additional info */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Why learn with {instructor.name}?</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4 text-muted-foreground">
                        <div className="flex items-start gap-3">
                            <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                            <span>Personalized 1-on-1 attention to meet your learning goals.</span>
                        </div>
                         <div className="flex items-start gap-3">
                            <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                            <span>Flexible scheduling to fit your busy life.</span>
                        </div>
                         <div className="flex items-start gap-3">
                            <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                            <span>Expert guidance from a highly-rated and qualified instructor.</span>
                        </div>
                    </CardContent>
                </Card>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TeacherProfileSkeleton() {
  return (
    <div className="bg-secondary/50 animate-pulse">
      <div className="container max-w-screen-xl py-12 md:py-20">
        <div className="grid lg:grid-cols-3 gap-12">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-12">
            <Card>
              <CardContent className="pt-8">
                <div className="flex flex-col sm:flex-row items-start gap-6">
                  <Skeleton className="h-32 w-32 rounded-full" />
                  <div className="flex-1 space-y-4">
                    <Skeleton className="h-10 w-3/4" />
                    <Skeleton className="h-6 w-1/2" />
                    <div className="flex flex-wrap gap-2 mt-4">
                      <Skeleton className="h-6 w-20 rounded-full" />
                      <Skeleton className="h-6 w-24 rounded-full" />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><Skeleton className="h-8 w-1/3" /></CardHeader>
              <CardContent className="space-y-4">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
              </CardContent>
            </Card>
            <Card>
              <CardHeader><Skeleton className="h-8 w-1/4" /></CardHeader>
              <CardContent className="grid sm:grid-cols-2 gap-6">
                <div className="space-y-3"><Skeleton className="h-40 w-full rounded-lg" /><Skeleton className="h-6 w-full" /></div>
                <div className="space-y-3"><Skeleton className="h-40 w-full rounded-lg" /><Skeleton className="h-6 w-full" /></div>
              </CardContent>
            </Card>
          </div>
          {/* Right Column */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24">
              <CardHeader><Skeleton className="h-8 w-1/2" /></CardHeader>
              <CardContent className="space-y-4">
                <Skeleton className="h-24 w-full" />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
