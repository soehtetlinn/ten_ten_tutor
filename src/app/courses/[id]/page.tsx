// This needs to be a client component to handle state for the calendar
'use client'; 

import { useState } from 'react';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import { courses } from '@/lib/mock-data';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Calendar } from '@/components/ui/calendar';
import { Star, CheckCircle, BookOpen, Clock, Users, Globe } from 'lucide-react';
import { format, startOfDay } from 'date-fns';


export default function CourseDetailPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const course = courses.find((c) => c.id === id);

  const [date, setDate] = useState<Date | undefined>(new Date());
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  if (!course) {
    notFound();
  }

  const { instructor } = course;
  
  const today = startOfDay(new Date());

  const availableSlots = date && instructor.availability ? instructor.availability[format(date, 'yyyy-MM-dd')] || [] : [];

  const handleDateSelect = (selectedDate: Date | undefined) => {
    setDate(selectedDate);
    setSelectedTime(null);
  };
  
  const availableDays = instructor.availability ? Object.keys(instructor.availability).map(d => new Date(d)) : [];

  return (
    <div className="bg-secondary/50">
      {/* Hero Section */}
      <div className="container max-w-screen-xl py-12 md:py-20">
        <div className="grid md:grid-cols-3 gap-8">
          <div className="md:col-span-2">
            <Badge variant="default" className="mb-2 bg-primary/10 text-primary">{course.subject}</Badge>
            <h1 className="text-4xl md:text-5xl font-bold font-headline tracking-tight">{course.title}</h1>
            <p className="mt-4 text-xl text-muted-foreground">{course.subtitle}</p>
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
            <div className="flex flex-wrap gap-2 mt-4">
              {course.tags.map(tag => <Badge key={tag} variant="outline">{tag}</Badge>)}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container max-w-screen-xl pb-20">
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
                <CardHeader><CardTitle className="font-headline">What you'll learn</CardTitle></CardHeader>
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

            {course.testimonials.length > 0 && (
              <Card>
                <CardHeader><CardTitle className="font-headline">Student Testimonials</CardTitle></CardHeader>
                <CardContent>
                  {course.testimonials.map((t, i) => (
                    <blockquote key={i} className="p-4 bg-secondary rounded-lg not-italic">
                      <p className="mb-2">"{t.quote}"</p>
                      <footer className="text-sm text-muted-foreground">- {t.studentName}</footer>
                    </blockquote>
                  ))}
                </CardContent>
              </Card>
            )}

          </div>

          <div className="lg:col-span-1">
            <Card className="sticky top-24">
                <CardHeader>
                    <div className="text-4xl font-bold text-primary">${course.priceUSD}</div>
                    <div className="text-muted-foreground">{course.priceMMK.toLocaleString()} MMK</div>
                </CardHeader>
                <CardContent className="space-y-4">
                    <ul className="space-y-3 text-sm text-muted-foreground border-b pb-4">
                        <li className="flex items-center"><BookOpen className="h-4 w-4 mr-2 text-primary" /> <strong>Format:</strong><span className="ml-1">{course.format}</span></li>
                        <li className="flex items-center"><Users className="h-4 w-4 mr-2 text-primary" /> <strong>Instruction:</strong><span className="ml-1">1-on-1 with Instructor</span></li>
                        <li className="flex items-center"><Clock className="h-4 w-4 mr-2 text-primary" /> <strong>Schedule:</strong><span className="ml-1">Flexible (Instructor Confirms)</span></li>
                        <li className="flex items-center"><Globe className="h-4 w-4 mr-2 text-primary" /> <strong>Language:</strong><span className="ml-1">English, Burmese</span></li>
                        <li className="flex items-center"><CheckCircle className="h-4 w-4 mr-2 text-primary" /> Reschedule up to 12 hours in advance</li>
                    </ul>
                    <div className="flex flex-col items-center pt-2">
                      <h3 className="font-headline text-lg font-semibold mb-2">Book Your First Session</h3>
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
                          Request to Book
                      </Button>
                      <p className="text-xs text-muted-foreground mt-2 text-center">You won't be charged yet</p>
                    </div>
                </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
