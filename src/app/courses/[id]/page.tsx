// This needs to be a client component to handle state for the calendar
'use client'; 

import { useState } from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import { courses } from '@/lib/mock-data';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Progress } from '@/components/ui/progress';
import { Star, MessageSquare, CalendarPlus, BookOpen, Download, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { notFound } from 'next/navigation';


export default function CourseDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const course = courses.find((c) => c.id === id);

  // Mock data for an enrolled student
  const enrollment = {
    progress: 66,
    nextSession: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
    nextSessionTime: '14:00',
  };

  if (!course) {
    notFound();
  }

  const { instructor } = course;
  
  return (
    <div className="bg-background">
      {/* Hero Section */}
      <div className="bg-card border-b">
        <div className="container max-w-screen-xl py-8">
            <div className="md:col-span-2">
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
             <Image
              src={course.imageUrl}
              alt={course.title}
              width={800}
              height={450}
              className="w-full h-auto object-cover rounded-lg shadow-lg"
              data-ai-hint={`${course.subject.toLowerCase()} ${course.tags[0].toLowerCase()}`}
            />
            
             <Card>
                <CardHeader><CardTitle className="font-headline flex items-center"><BookOpen className="mr-2 h-5 w-5"/> Course Materials</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-secondary rounded-lg">
                        <p className="font-medium">SAT Math Full Syllabus.pdf</p>
                        <Button variant="ghost" size="icon"><Download className="h-5 w-5"/></Button>
                    </div>
                     <div className="flex items-center justify-between p-3 bg-secondary rounded-lg">
                        <p className="font-medium">Practice Test 1.pdf</p>
                        <Button variant="ghost" size="icon"><Download className="h-5 w-5"/></Button>
                    </div>
                     <div className="flex items-center justify-between p-3 bg-secondary rounded-lg">
                        <p className="font-medium">Session 1 Notes.pdf</p>
                        <Button variant="ghost" size="icon"><Download className="h-5 w-5"/></Button>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader><CardTitle className="font-headline">About this Course</CardTitle></CardHeader>
                <CardContent>
                    <p>{course.description}</p>
                </CardContent>
            </Card>

            <Card>
                <CardHeader><CardTitle className="font-headline">Session Plan</CardTitle></CardHeader>
                <CardContent>
                    <Accordion type="single" collapsible className="w-full">
                        {course.sessionPlan.map((session, index) => (
                            <AccordionItem key={index} value={`item-${index}`}>
                                <AccordionTrigger className="font-semibold">{`Session ${index+1}: ${session.title}`}</AccordionTrigger>
                                <AccordionContent>{session.description}</AccordionContent>
                            </AccordionItem>
                        ))}
                    </Accordion>
                </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              <Card>
                  <CardHeader>
                      <CardTitle className="font-headline">Student Hub</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                      <div>
                          <div className="flex justify-between items-center mb-1">
                              <p className="text-sm text-muted-foreground">Progress</p>
                              <p className="text-sm font-semibold">{enrollment.progress}%</p>
                          </div>
                          <Progress value={enrollment.progress} className="h-2" />
                      </div>
                      <Button size="lg" className="w-full">
                          <MessageSquare className="mr-2 h-4 w-4" /> Message Instructor
                      </Button>
                      <Button size="lg" variant="outline" className="w-full">
                          <CalendarPlus className="mr-2 h-4 w-4" /> Schedule Session
                      </Button>
                  </CardContent>
              </Card>
              <Card>
                  <CardHeader>
                      <CardTitle className="font-headline text-lg flex items-center">
                        <Clock className="mr-2 h-5 w-5" /> Your Next Session
                      </CardTitle>
                  </CardHeader>
                  <CardContent>
                      <p className="text-2xl font-bold">{format(enrollment.nextSession, 'EEE, MMM d')}</p>
                      <p className="text-lg text-muted-foreground">{enrollment.nextSessionTime}</p>
                       <Button variant="link" className="p-0 h-auto mt-2">Reschedule</Button>
                  </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
