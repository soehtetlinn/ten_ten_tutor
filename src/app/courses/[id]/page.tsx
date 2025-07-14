// src/app/courses/[id]/page.tsx
'use client'; 

import { useParams, notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { courses } from '@/lib/mock-data';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { CheckCircle, BookOpen, Users, Star, Award, MessageSquare } from 'lucide-react';

export default function CourseDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const course = courses.find((c) => c.id === id);

  if (!course) {
    notFound();
  }

  const { instructor } = course;

  return (
    <div className="bg-secondary/30">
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
        <div className="grid lg:grid-cols-3 gap-8 lg:gap-12">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-8">
             <Card>
                <CardContent className="p-0">
                    <Image
                        src={course.imageUrl}
                        alt={course.title}
                        width={800}
                        height={450}
                        className="w-full h-auto object-cover rounded-t-lg"
                        data-ai-hint={`${course.subject.toLowerCase()} ${course.tags[0].toLowerCase()}`}
                    />
                </CardContent>
             </Card>
             
             <Card>
                <CardHeader><CardTitle className="font-headline">What you'll learn</CardTitle></CardHeader>
                <CardContent className="grid sm:grid-cols-2 gap-x-6 gap-y-4">
                    {course.sessionPlan.map((session, index) => (
                        <div key={index} className="flex items-start">
                            <CheckCircle className="h-5 w-5 mr-3 mt-1 text-primary flex-shrink-0" />
                            <span>{session.title}</span>
                        </div>
                    ))}
                </CardContent>
            </Card>

            <Card>
                <CardHeader><CardTitle className="font-headline">Session Plan</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                    {course.sessionPlan.map((session, index) => (
                        <div key={index} className="flex items-start p-4 border rounded-lg bg-card hover:bg-secondary/50 transition-colors">
                           <div className="font-bold text-primary mr-4">{`S${index+1}`}</div>
                           <div>
                             <h3 className="font-semibold">{session.title}</h3>
                             <p className="text-sm text-muted-foreground mt-1">{session.description}</p>
                           </div>
                        </div>
                    ))}
                </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="font-headline">About the Instructor</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4">
                  <Avatar className="h-16 w-16">
                    <AvatarImage src={instructor.avatarUrl} data-ai-hint="person" />
                    <AvatarFallback>{instructor.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-bold text-lg">{instructor.name}</h3>
                    <div className="flex items-center gap-1 text-amber-400">
                        <Star className="w-4 h-4 fill-current" />
                        <span className="font-bold text-foreground">{instructor.rating}</span>
                        <span className="text-sm text-muted-foreground">({instructor.reviews} reviews)</span>
                    </div>
                  </div>
                </div>
                <p className="text-muted-foreground mt-4">{instructor.bio}</p>
                <Button asChild variant="secondary" className="mt-4">
                    <Link href={`/teachers/${instructor.id}`}>View Full Profile</Link>
                </Button>
              </CardContent>
            </Card>

            {course.testimonials.length > 0 && (
                 <Card>
                    <CardHeader><CardTitle className="font-headline">What Students Are Saying</CardTitle></CardHeader>
                    <CardContent className="space-y-6">
                        {course.testimonials.map((testimonial, index) => (
                            <div key={index}>
                                <p className="italic text-muted-foreground">"{testimonial.quote}"</p>
                                <p className="text-right font-semibold mt-2">- {testimonial.studentName}</p>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            )}
          </div>

          {/* Right Column (Sticky) */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              <Card className="shadow-lg">
                  <CardHeader className="text-center">
                      <CardTitle className="text-3xl font-bold text-primary">${course.priceUSD}</CardTitle>
                      <CardDescription>or {course.priceMMK.toLocaleString()} MMK</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button size="lg" className="w-full">Enroll Now</Button>
                    <Button variant="outline" className="w-full mt-2">
                        <MessageSquare className="mr-2 h-4 w-4" /> Message Instructor
                    </Button>
                  </CardContent>
                  <CardFooter className="flex-col items-start gap-3 text-sm text-muted-foreground">
                      <div className="flex items-center gap-2">
                          <BookOpen size={16}/>
                          <span>{course.sessionPlan.length} sessions</span>
                      </div>
                      <div className="flex items-center gap-2">
                          <Users size={16} />
                          <span>{course.format}</span>
                      </div>
                       <div className="flex items-center gap-2">
                          <Award size={16} />
                          <span>Certificate of Completion</span>
                      </div>
                  </CardFooter>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
