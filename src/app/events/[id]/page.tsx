// src/app/events/[id]/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useParams, notFound } from 'next/navigation';
import Image from 'next/image';
import { getEventById } from '@/lib/eventService';
import { getCoursesByIds } from '@/lib/courseService';
import type { Event, Course } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar, MapPin, Tag, User, Ticket, Link as LinkIcon, ExternalLink, BookOpen } from 'lucide-react';
import { format } from 'date-fns';
import CourseCard from '@/components/course-card';

export default function EventDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const [event, setEvent] = useState<Event | null>(null);
  const [relatedCourses, setRelatedCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!id) return;

    async function fetchData() {
      setIsLoading(true);
      const fetchedEvent = await getEventById(id);
      if (fetchedEvent) {
        setEvent(fetchedEvent);
        if (fetchedEvent.relatedCourses && fetchedEvent.relatedCourses.length > 0) {
            const fetchedCourses = await getCoursesByIds(fetchedEvent.relatedCourses);
            setRelatedCourses(fetchedCourses);
        }
      }
      setIsLoading(false);
    }
    fetchData();
  }, [id]);

  if (isLoading) {
    return <EventDetailSkeleton />;
  }

  if (!event) {
    notFound();
  }

  const handleRegisterClick = () => {
    // For now, redirects to messenger. This can be updated later.
    window.open('https://m.me/your-page-id', '_blank');
  }

  return (
    <div className="bg-secondary/20">
      <div className="container max-w-screen-xl py-12 px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-3 gap-8 lg:gap-12">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-8">
            <div>
              <p className="text-primary font-semibold mb-2">{event.category}</p>
              <h1 className="text-4xl md:text-5xl font-bold font-headline tracking-tight">{event.title}</h1>
            </div>

            <Image
              src={event.imageUrl}
              alt={event.title}
              width={800}
              height={450}
              className="w-full rounded-lg shadow-lg"
              data-ai-hint={`${event.category.toLowerCase()} event`}
            />
            
            <Card>
                <CardHeader><CardTitle className="font-headline">About this Event</CardTitle></CardHeader>
                <CardContent>
                     <p className="text-muted-foreground whitespace-pre-wrap">{event.description}</p>
                </CardContent>
            </Card>

            {relatedCourses.length > 0 && (
                <Card>
                    <CardHeader><CardTitle className="font-headline flex items-center gap-2"><BookOpen/> Related Courses</CardTitle></CardHeader>
                    <CardContent className="grid sm:grid-cols-2 gap-6">
                       {relatedCourses.map(course => (
                           <CourseCard key={course.id} course={course}/>
                       ))}
                    </CardContent>
                </Card>
            )}
          </div>

          {/* Right Column (Sticky) */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              <Card className="shadow-lg">
                  <CardHeader>
                      <CardTitle className="text-4xl font-bold font-headline text-primary">
                        {event.cost === 'Free' ? 'Free' : `$${event.price}`}
                      </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Button size="lg" className="w-full" onClick={handleRegisterClick}>
                      <Ticket className="mr-2" /> {event.cost === 'Paid' ? 'Buy Ticket' : 'Register Now'}
                    </Button>
                    <div className="text-sm text-muted-foreground pt-4 space-y-3">
                        <div className="flex items-start gap-3">
                            <Calendar className="h-5 w-5 text-primary mt-0.5"/>
                            <div>
                                <p className="font-medium text-foreground">{format(new Date(event.date), 'eeee, MMMM d, yyyy')}</p>
                                <p>{format(new Date(event.date), 'p')}</p>
                            </div>
                        </div>
                         <div className="flex items-start gap-3">
                            <MapPin className="h-5 w-5 text-primary mt-0.5"/>
                            <div>
                                <p className="font-medium text-foreground">{event.type}</p>
                                <p>{event.type === 'In-Person' ? event.location : 'Online'}</p>
                            </div>
                        </div>
                         <div className="flex items-start gap-3">
                            <User className="h-5 w-5 text-primary mt-0.5"/>
                            <div>
                                <p className="font-medium text-foreground">Hosted by</p>
                                <p>{event.host.name}</p>
                            </div>
                        </div>
                        {event.virtualLink && (
                            <Button asChild variant="outline" className="w-full">
                                <a href={event.virtualLink} target="_blank" rel="noopener noreferrer">
                                    <ExternalLink className="mr-2"/> Join Virtual Event
                                </a>
                            </Button>
                        )}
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

function EventDetailSkeleton() {
  return (
    <div className="container max-w-screen-xl py-12 animate-pulse px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-3 gap-8 lg:gap-12">
            <div className="lg:col-span-2 space-y-8">
                <div className="space-y-4">
                    <Skeleton className="h-6 w-1/4" />
                    <Skeleton className="h-12 w-full" />
                </div>
                <Skeleton className="w-full h-96 rounded-lg" />
                <Skeleton className="w-full h-48 rounded-lg" />
            </div>
            <div className="lg:col-span-1">
                <div className="sticky top-24 space-y-6">
                    <Skeleton className="w-full h-64 rounded-lg" />
                </div>
            </div>
        </div>
    </div>
  )
}
