// src/app/teachers/[id]/page.tsx
'use client';
import { useState, useMemo, useEffect } from 'react';
import { notFound, useParams } from 'next/navigation';
import Image from 'next/image';
import { getInstructorById } from '@/lib/instructorService';
import { getCoursesByInstructor } from '@/lib/courseService';
import { Instructor, Course, TimeRange } from '@/lib/types';
import CourseCard from '@/components/course-card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import { Star, Award, BookOpen, MessageSquare, CheckCircle, Video, Languages, Sparkles } from 'lucide-react';
import { format, startOfDay, parseISO, getDay, addDays, startOfWeek, parse, addMinutes } from 'date-fns';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function calculateAvailableSlots(date: Date, instructor: Instructor): string[] {
    if (!instructor?.weeklyAvailability) return [];
    
    const settingsTimezone = instructor.timezone || 'Asia/Yangon';
    const dateKey = format(date, 'yyyy-MM-dd');
    const dayOfWeek = daysOfWeek[getDay(date)];
    
    const override = instructor.dateOverrides?.[dateKey];

    let effectiveRanges: TimeRange[] = [];

    if (override) {
        if (override.isUnavailable) {
            return []; // Completely unavailable
        }
        if (override.timeRanges && override.timeRanges.length > 0) {
            effectiveRanges = override.timeRanges;
        } else {
             effectiveRanges = instructor.weeklyAvailability[dayOfWeek] || [];
        }
    } else {
        effectiveRanges = instructor.weeklyAvailability[dayOfWeek] || [];
    }
    
    if (effectiveRanges.length === 0) return [];
    
    const allSlots: string[] = [];
    effectiveRanges.forEach(range => {
        let currentTime = parse(range.from, 'HH:mm', date);
        const endTime = parse(range.to, 'HH:mm', date);

        while (currentTime < endTime) {
            allSlots.push(format(currentTime, 'HH:mm'));
            currentTime = addMinutes(currentTime, 30);
        }
    });
    
    return allSlots.sort();
}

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
    if (!instructor) return [];
    const days = new Set<string>();
    const today = startOfDay(new Date());

    // Add days from weekly availability for the next 4 weeks
    if (instructor.weeklyAvailability) {
        for (const dayName in instructor.weeklyAvailability) {
            const dayIndex = daysOfWeek.indexOf(dayName);
            if (dayIndex !== -1) {
                for (let i=0; i<4; i++) {
                    let d = startOfWeek(addDays(today, i * 7));
                    d = addDays(d, dayIndex);
                    if (d >= today) {
                        days.add(format(d, 'yyyy-MM-dd'));
                    }
                }
            }
        }
    }
    
    // Process overrides
    if (instructor.dateOverrides) {
        for (const dateKey in instructor.dateOverrides) {
            if (parseISO(dateKey) >= today) {
                if (instructor.dateOverrides[dateKey].isUnavailable) {
                    days.delete(dateKey); // Remove if marked unavailable
                } else if (instructor.dateOverrides[dateKey].timeRanges && instructor.dateOverrides[dateKey].timeRanges!.length > 0) {
                    days.add(dateKey); // Add if has specific availability
                }
            }
        }
    }
    return Array.from(days).map(d => parseISO(d));
  }, [instructor]);
  
  const availableSlots = useMemo(() => {
    if (!date || !instructor) return [];
    return calculateAvailableSlots(date, instructor);
  }, [date, instructor]);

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
  
  const hasTeachingDetails = instructor.teachingStyle || (instructor.languages && instructor.languages.length > 0) || instructor.funFact;

  return (
    <div className="bg-secondary/50">
      <div className="container max-w-screen-xl py-12 md:py-20 px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-3 gap-12">
          {/* Left Column - Main Content */}
          <div className="lg:col-span-2 space-y-12">
            <Card>
              <CardContent className="pt-8">
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left">
                  <Avatar className="h-24 w-24 sm:h-32 sm:w-32 shadow-lg flex-shrink-0">
                    <AvatarImage src={instructor.avatarUrl} data-ai-hint="person portrait" />
                    <AvatarFallback>{instructor.name.substring(0, 2)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <h1 className="text-3xl md:text-4xl font-bold font-headline">{instructor.name}</h1>
                    <div className="flex items-center justify-center sm:justify-start gap-4 mt-2">
                        <div className="flex items-center gap-1 text-amber-400">
                            <Star className="w-5 h-5 fill-current" />
                            <span className="font-bold text-foreground text-lg">{instructor.rating}</span>
                            <span className="text-sm text-muted-foreground">({instructor.reviews} reviews)</span>
                        </div>
                    </div>
                    <div className="flex flex-wrap gap-2 justify-center sm:justify-start mt-4">
                      {instructor.subjects.map((subject) => (
                        <Badge key={subject} variant="secondary">{subject}</Badge>
                      ))}
                    </div>
                     <div className="flex flex-col sm:flex-row gap-4 mt-6 justify-center sm:justify-start">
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
            
            {hasTeachingDetails && (
                 <Card>
                    <CardHeader><CardTitle className="font-headline">Teaching Details</CardTitle></CardHeader>
                    <CardContent className="space-y-6">
                        {instructor.teachingStyle && (
                            <div>
                                <h4 className="font-semibold mb-2">My Teaching Style</h4>
                                <p className="text-muted-foreground whitespace-pre-wrap">{instructor.teachingStyle}</p>
                            </div>
                        )}
                        {instructor.languages && instructor.languages.length > 0 && (
                            <div>
                                <h4 className="font-semibold mb-2 flex items-center gap-2"><Languages size={20} /> Languages</h4>
                                <div className="flex flex-wrap gap-2">
                                    {instructor.languages.map(lang => <Badge key={lang} variant="outline">{lang}</Badge>)}
                                </div>
                            </div>
                        )}
                         {instructor.funFact && (
                            <div>
                                <h4 className="font-semibold mb-2 flex items-center gap-2"><Sparkles size={20} /> Fun Fact</h4>
                                <p className="text-muted-foreground">{instructor.funFact}</p>
                            </div>
                        )}
                    </CardContent>
                 </Card>
            )}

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
                {instructor.introVideoUrl && (
                  <Card>
                    <CardHeader><CardTitle className="flex items-center gap-2"><Video size={20} /> Meet {instructor.name.split(' ')[0]}</CardTitle></CardHeader>
                    <CardContent>
                        <div className="aspect-video">
                        <iframe
                            className="w-full h-full rounded-lg"
                            src={instructor.introVideoUrl.replace("watch?v=", "embed/")}
                            title="YouTube video player"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                        ></iframe>
                        </div>
                    </CardContent>
                  </Card>  
                )}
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
      <div className="container max-w-screen-xl py-12 md:py-20 px-4 sm:px-6 lg:px-8">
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
