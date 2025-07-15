
'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import CourseCard from '@/components/course-card';
import { Skeleton } from '@/components/ui/skeleton';
import type { Course } from '@/lib/types';
import { getAllCourses } from '@/lib/courseService';
import { CheckCircle, BookOpen, Users, ArrowRight } from 'lucide-react';

const testimonials = [
  {
    quote: "Dr. Aung Kyaw made complex math problems seem easy. My score improved by 150 points!",
    name: "Myat Thu",
    course: "SAT Math Student",
    avatar: "https://placehold.co/100x100.png",
  },
  {
    quote: "Ma Thida's feedback was incredibly detailed. I finally understood what IELTS examiners are looking for.",
    name: "Thiri",
    course: "IELTS Writing Student",
    avatar: "https://placehold.co/100x100.png",
  },
];

export default function Home() {
  const [allCourses, setAllCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchCourses() {
      setIsLoading(true);
      const courses = await getAllCourses();
      setAllCourses(courses);
      setIsLoading(false);
    }
    fetchCourses();
  }, []);

  const oneOnOneCourses = allCourses.filter(c => c.format === '1-on-1 Course');
  const tutoringBundles = allCourses.filter(c => c.format === 'Tutoring Bundle');

  const CourseListSkeleton = () => (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8 mt-12">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="flex flex-col space-y-3">
          <Skeleton className="h-[200px] w-full rounded-xl" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-1/4" />
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="space-y-20 md:space-y-32">
      {/* Hero Section */}
      <section className="container max-w-screen-xl text-center py-20 md:py-32 px-4 sm:px-6 lg:px-8">
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold font-headline tracking-tight mb-6">
          Find your perfect class.
          <br />
          <span className="text-primary">Learn 1-on-1, on your time.</span>
        </h1>
        <p className="max-w-2xl mx-auto text-lg md:text-xl text-muted-foreground mb-8">
          Burmese instructors. Flexible schedule. Real exam success.
        </p>
        <div className="flex justify-center gap-4">
          <Button asChild size="lg">
            <Link href="/courses">
              Browse Courses <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/teachers">Find a Teacher</Link>
          </Button>
        </div>
      </section>

      {/* 1-on-1 Courses Section */}
      <section className="container max-w-screen-xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
            <h2 className="text-3xl md:text-4xl font-bold font-headline">1-on-1 Courses</h2>
            <p className="mt-4 text-lg text-muted-foreground">Fixed-structure, goal-based courses like IELTS Writing Boost or SAT Math Practice.</p>
        </div>
        {isLoading ? <CourseListSkeleton /> : (
            <>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8 mt-12">
                {oneOnOneCourses.slice(0, 3).map((course) => (
                  <CourseCard key={course.id} course={course} />
                ))}
              </div>
              <div className="text-center mt-12">
                  <Button asChild size="lg" variant="outline">
                      <Link href="/courses?format=1-on-1+Course">View All 1-on-1 Courses</Link>
                  </Button>
              </div>
            </>
        )}
      </section>
      
      {/* Tutoring Bundles Section */}
      <section className="container max-w-screen-xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
            <h2 className="text-3xl md:text-4xl font-bold font-headline">Tutoring Bundles</h2>
            <p className="mt-4 text-lg text-muted-foreground">Flexible 1-on-1 help sessions for homework, exam prep, or specific topics.</p>
        </div>
        {isLoading ? <CourseListSkeleton /> : (
          <>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8 mt-12 justify-center">
              {tutoringBundles.slice(0, 3).map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
             <div className="text-center mt-12">
                <Button asChild size="lg" variant="outline">
                    <Link href="/courses?format=Tutoring+Bundle">View All Tutoring Bundles</Link>
                </Button>
            </div>
          </>
        )}
      </section>

      {/* Testimonials Section */}
      <section className="bg-secondary py-20 md:py-28">
        <div className="container max-w-screen-xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl md:text-4xl font-bold font-headline">Success Stories from Our Students</h2>
            <p className="mt-4 text-lg text-muted-foreground">See how Ten-Ten Tutor has made a difference.</p>
          </div>
          <div className="grid md:grid-cols-2 gap-8 mt-12">
            {testimonials.map((testimonial) => (
              <Card key={testimonial.name} className="bg-card">
                <CardContent className="pt-6">
                  <p className="italic text-lg">"{testimonial.quote}"</p>
                  <div className="flex items-center mt-4">
                    <Avatar>
                      <AvatarImage src={testimonial.avatar} data-ai-hint="person" />
                      <AvatarFallback>{testimonial.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="ml-4">
                      <p className="font-semibold">{testimonial.name}</p>
                      <p className="text-sm text-muted-foreground">{testimonial.course}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Become an Instructor Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="container max-w-screen-xl">
            <div className="bg-primary/10 rounded-lg p-8 md:p-12">
                <div className="grid md:grid-cols-2 gap-8 items-center">
                    <div>
                        <h2 className="text-3xl md:text-4xl font-bold font-headline text-primary">Share Your Expertise</h2>
                        <p className="mt-4 text-lg text-muted-foreground">Join our community of instructors and start earning by teaching subjects you're passionate about.</p>
                        <Button asChild size="lg" className="mt-6">
                            <Link href="/instructor/submit">Become an Instructor</Link>
                        </Button>
                    </div>
                    <div className="hidden md:block">
                        <Image src="https://placehold.co/600x400.png" alt="Instructor teaching online" data-ai-hint="teacher laptop" width={600} height={400} className="rounded-lg shadow-md" />
                    </div>
                </div>
            </div>
        </div>
      </section>
    </div>
  );
}
