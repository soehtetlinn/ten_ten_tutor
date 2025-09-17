// src/app/course-details/[id]/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useParams, notFound, useRouter } from 'next/navigation';
import Image from 'next/image';
import { getCourseById, getAllCourses } from '@/lib/courseService';
import { Course } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { CheckCircle, BookOpen, Users, Star, MessageSquare, Calendar, Clock, Package, BrainCircuit, Wallet, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';


export default function PublicCourseDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const [course, setCourse] = useState<Course | null>(null);
  const [relatedCourses, setRelatedCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!id) return;

    async function fetchData() {
      setIsLoading(true);
      const fetchedCourse = await getCourseById(id);
      if (fetchedCourse) {
        setCourse(fetchedCourse);
        // Fetch related courses
        const allCourses = await getAllCourses();
        const related = allCourses
          .filter(c => c.tags?.some(tag => fetchedCourse.tags?.includes(tag)) && c.id !== fetchedCourse.id)
          .slice(0, 2);
        setRelatedCourses(related);
      } else {
        setCourse(null);
      }
      setIsLoading(false);
    }
    fetchData();
  }, [id]);


  if (isLoading) {
    return <CourseDetailSkeleton />;
  }

  if (!course) {
    notFound();
  }
  
  const getTagLink = (tag: string) => {
    return course.format === 'Tutoring Bundle'
      ? `/tutoring?tags=${encodeURIComponent(tag)}`
      : `/courses?tags=${encodeURIComponent(tag)}`;
  };

  const { instructor, reviews } = course;
  
  const categoryHint = course.tags?.[0] ? course.tags[0].toLowerCase() : 'course';

  const MainContent = () => (
     <div className="lg:col-span-2 space-y-8">
        <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
                {course.tags?.map((tag) => (
                    <Link key={tag} href={getTagLink(tag)}>
                      <Badge variant="secondary" className="transition-colors hover:bg-primary/20">{tag}</Badge>
                    </Link>
                ))}
            </div>
            <h1 className="text-4xl md:text-5xl font-bold font-headline tracking-tight">{course.title}</h1>
            <p className="text-lg text-muted-foreground">{course.subtitle}</p>
            
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-muted-foreground">
                <div className="flex items-center gap-2">
                    <Star className="w-5 h-5 text-amber-400 fill-current" />
                    <span className="font-bold text-foreground">{course.averageRating.toFixed(1)}</span>
                    <span>({course.reviewCount} {course.reviewCount === 1 ? 'review' : 'reviews'})</span>
                </div>
                 {course.format === 'Group Course' && course.schedule && (
                    <>
                        <div className="flex items-center gap-2">
                            <Calendar className="h-5 w-5"/>
                            <span>{course.schedule.days.join(', ')}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Clock className="h-5 w-5"/>
                            <span>{course.schedule.startTime} - {course.schedule.endTime} ({course.schedule.timeZone})</span>
                        </div>
                    </>
                )}
            </div>
        </div>

        <Image
            src={course.imageUrl}
            alt={course.title}
            width={800}
            height={450}
            className="w-full rounded-lg shadow-lg"
            data-ai-hint={`${categoryHint} course`}
        />

        <Card>
            <CardHeader><CardTitle className="font-headline">Course Description</CardTitle></CardHeader>
            <CardContent>
                <p className="text-muted-foreground whitespace-pre-wrap">{course.description}</p>
            </CardContent>
        </Card>
        
        {course.sessionPlan && course.sessionPlan.length > 0 && (
            <Card>
                <CardHeader><CardTitle className="font-headline">{course.format === 'Tutoring Bundle' ? 'Potential Topics' : 'Course Plan'}</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                    {course.sessionPlan.map((session, index) => (
                        <div key={index} className="flex items-start p-4 border rounded-lg bg-card hover:bg-secondary/50 transition-colors">
                            <div className="font-bold text-primary mr-4">{index + 1}</div>
                            <div className="min-w-0">
                                <h3 className="font-semibold break-words">{session.title}</h3>
                                <p className="text-sm text-muted-foreground mt-1 break-words">{session.description}</p>
                            </div>
                        </div>
                    ))}
                </CardContent>
            </Card>
        )}
        
        {reviews && reviews.length > 0 && (
            <Card>
                <CardHeader><CardTitle className="font-headline">What Students Are Saying</CardTitle></CardHeader>
                <CardContent className="space-y-6">
                    {reviews.map((review, index) => (
                        <div key={index} className="flex gap-4">
                            <Avatar className="h-10 w-10">
                                <AvatarImage src={review.studentAvatar} data-ai-hint="person" />
                                <AvatarFallback>{review.studentName.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div>
                                <div className="flex items-center gap-2">
                                    <p className="font-semibold">{review.studentName}</p>
                                    <div className="flex items-center gap-0.5 text-amber-400">
                                        {[...Array(5)].map((_, i) => (
                                            <Star key={i} className={`h-4 w-4 ${i < review.rating ? 'fill-current' : 'fill-transparent stroke-current'}`} />
                                        ))}
                                    </div>
                                </div>
                                <p className="text-sm text-muted-foreground mt-1">{format(new Date(review.createdAt), 'PPP')}</p>
                                <p className="mt-2 italic">"{review.comment}"</p>
                            </div>
                        </div>
                    ))}
                </CardContent>
            </Card>
        )}
        
        <Card className="overflow-hidden">
            <CardHeader className="bg-secondary/30">
                <CardTitle className="font-headline">About The Instructor</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
                 <div className="flex flex-col md:flex-row items-center md:items-start gap-6 text-center md:text-left">
                    <Avatar className="w-28 h-28 md:w-32 md:h-32 shadow-md flex-shrink-0">
                        <AvatarImage src={instructor.avatarUrl} data-ai-hint="person portrait" />
                        <AvatarFallback className="text-4xl">{instructor.name.substring(0, 2)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-grow">
                        <h3 className="text-2xl font-bold font-headline">{instructor.name}</h3>
                        <div className="flex items-center justify-center md:justify-start gap-1 text-amber-400 mt-1">
                            <Star className="w-5 h-5 fill-current" />
                            <span className="font-bold text-foreground text-base">{instructor.rating}</span>
                            <span className="text-sm text-muted-foreground">({instructor.reviews} reviews)</span>
                        </div>
                        <p className="mt-3 text-muted-foreground whitespace-pre-wrap break-words line-clamp-4">{instructor.bio}</p>
                        <Button variant="secondary" className="mt-4" asChild>
                           <Link href={`/teachers/${course.instructorId}`}>View Full Profile & Courses</Link>
                        </Button>
                    </div>
                </div>
            </CardContent>
        </Card>

        </div>
  );

  const EnrollmentDialog = ({ buttonText, dialogTitle, courseFormat }: { buttonText: string, dialogTitle: string, courseFormat: string }) => (
    <Dialog>
        <DialogTrigger asChild>
            <Button size="lg" className="w-full">
                {buttonText}
            </Button>
        </DialogTrigger>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>{dialogTitle}</DialogTitle>
                <DialogDescription>
                    To complete your enrollment:
                </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 text-center">
                <p className="text-muted-foreground">
                    Please screenshot this page with the {courseFormat} title visible, then send it to our team on Telegram.
                </p>
                <Button asChild className="w-full">
                    <a href="https://t.me/your_telegram_username" target="_blank" rel="noopener noreferrer">
                        Go to Telegram <ArrowRight className="ml-2 h-4 w-4" />
                    </a>
                </Button>
            </div>
        </DialogContent>
    </Dialog>
  );

  const StickySidebar = () => {
    let cardContent;

    switch(course.format) {
        case 'Tutoring Bundle':
            cardContent = (
                <>
                    <CardHeader>
                         <CardTitle className="font-headline flex items-center gap-2"><Wallet/> Pricing Tiers</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                         {course.pricingTiers?.map((tier, index) => (
                            <div key={index} className="flex justify-between items-center p-3 rounded-lg border bg-secondary/50">
                                <span className="font-semibold">{tier.sessions} Session{tier.sessions > 1 ? 's' : ''}</span>
                                <div className="text-right">
                                    <p className="font-bold text-primary">{tier.priceMMK.toLocaleString()} MMK</p>
                                    <p className="text-xs text-muted-foreground">${tier.priceUSD.toLocaleString()} USD</p>
                                </div>
                            </div>
                        ))}
                        <div className="!mt-6">
                            <EnrollmentDialog 
                                buttonText="Book a Session"
                                dialogTitle="Booking Process"
                                courseFormat="bundle"
                            />
                        </div>
                    </CardContent>
                </>
            );
            break;
        case 'Group Course':
             cardContent = (
                <>
                  <CardHeader>
                      <CardTitle className="text-4xl font-bold font-headline text-primary">${course.priceUSD.toLocaleString()}</CardTitle>
                      <CardDescription>or {course.priceMMK.toLocaleString()} MMK per seat</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <EnrollmentDialog 
                        buttonText="Enroll in Group Class"
                        dialogTitle="Enrollment Process"
                        courseFormat="course"
                    />
                    <Button variant="outline" className="w-full">
                        <MessageSquare className="mr-2 h-4 w-4" /> Message Instructor
                    </Button>
                     <div className="text-sm text-muted-foreground pt-4 space-y-3">
                         <div className="flex items-center gap-3">
                            <BookOpen className="h-5 w-5 text-primary"/>
                            <span>{course.sessionPlan.length} live sessions</span>
                        </div>
                         {course.schedule && (
                            <div className="flex items-start gap-3">
                                <Calendar className="h-5 w-5 text-primary mt-0.5"/>
                                <div>
                                    <p className="font-semibold text-foreground">Schedule</p>
                                    <span>{course.schedule.days.join(', ')} at {course.schedule.startTime} - {course.schedule.endTime} {course.schedule.timeZone}</span>
                                </div>
                            </div>
                        )}
                    </div>
                  </CardContent>
                </>
            );
            break;
        default: // Private Class
            cardContent = (
                <>
                  <CardHeader>
                      <CardTitle className="text-4xl font-bold font-headline text-primary">${course.priceUSD.toLocaleString()}</CardTitle>
                      <CardDescription>or {course.priceMMK.toLocaleString()} MMK</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                     <EnrollmentDialog 
                        buttonText="Enroll Now"
                        dialogTitle="Enrollment Process"
                        courseFormat="course"
                    />
                    <Button variant="outline" className="w-full">
                        <MessageSquare className="mr-2 h-4 w-4" /> Message Instructor
                    </Button>
                    <div className="text-sm text-muted-foreground pt-4 space-y-3">
                         <div className="flex items-center gap-3">
                            <BookOpen className="h-5 w-5 text-primary"/>
                            <span>{course.sessionPlan.length} structured sessions</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <Users className="h-5 w-5 text-primary"/>
                            <span>1-on-1 Exclusive</span>
                        </div>
                    </div>
                  </CardContent>
                </>
            );
    }
    return (
        <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              <Card className="shadow-lg">
                {cardContent}
              </Card>
                
               {relatedCourses.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle className="font-headline">Related Courses</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                       {relatedCourses.map(relatedCourse => (
                         <div key={relatedCourse.id}>
                            <Link href={`/course-details/${relatedCourse.id}`} className="font-semibold hover:text-primary">{relatedCourse.title}</Link>
                            <p className="text-sm text-muted-foreground">by {relatedCourse.instructor.name}</p>
                        </div>
                       ))}
                    </CardContent>
                </Card>
               )}
            </div>
          </div>
    )
  }

  return (
    <div className="bg-secondary/20">
      <div className="container py-12 px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-3 gap-8 lg:gap-12">
            <MainContent />
            <StickySidebar />
        </div>
      </div>
    </div>
  );
}

function CourseDetailSkeleton() {
  return (
    <div className="container py-12 animate-pulse px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-3 gap-8 lg:gap-12">
            <div className="lg:col-span-2 space-y-8">
                <div className="space-y-4">
                    <Skeleton className="h-6 w-1/4" />
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-8 w-3/4" />
                </div>
                <Skeleton className="w-full h-96 rounded-lg" />
                <Skeleton className="w-full h-64 rounded-lg" />
                <Skeleton className="w-full h-48 rounded-lg" />
            </div>
            <div className="lg:col-span-1">
                <div className="sticky top-24 space-y-6">
                    <Skeleton className="w-full h-64 rounded-lg" />
                    <Skeleton className="w-full h-48 rounded-lg" />
                </div>
            </div>
        </div>
    </div>
  )
}
