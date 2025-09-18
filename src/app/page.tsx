

'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import CourseCard from '@/components/course-card';
import { Skeleton } from '@/components/ui/skeleton';
import type { Course } from '@/lib/types';
import { getAllCourses } from '@/lib/courseService';
import { ArrowRight, CheckCircle } from 'lucide-react';
import { useLanguage } from '@/contexts/language-context';

const testimonials = [
  {
    quote: "Dr. Aung Kyaw made complex math problems seem easy. My score improved by 150 points!",
    name: "Myat Thu",
    course: "SAT Math Student",
  },
  {
    quote: "Ma Thida's feedback was incredibly detailed. I finally understood what IELTS examiners are looking for.",
    name: "Thiri",
    course: "IELTS Writing Student",
  },
];

export default function Home() {
  const [allCourses, setAllCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { t } = useLanguage();

  useEffect(() => {
    async function fetchCourses() {
      setIsLoading(true);
      const courses = await getAllCourses();
      setAllCourses(courses);
      setIsLoading(false);
    }
    fetchCourses();
  }, []);

  const privateCourses = allCourses.filter(c => c.format === 'Private Class');
  const tutoringBundles = allCourses.filter(c => c.format === 'Tutoring Bundle');

  const CourseListSkeleton = () => (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8 mt-12">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="flex flex-col space-y-3">
          <Skeleton className="h-[120px] w-full rounded-xl" />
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
    <div className="space-y-20 md:space-y-28">
      {/* Hero Section */}
      <section className="text-center py-20 md:py-32 px-4 sm:px-6 lg:px-8">
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold font-headline tracking-tight mb-6">
          {t('findYourPerfectClass')}
          <br />
          <span className="text-primary">{t('learn1on1')}</span>
        </h1>
        <p className="max-w-2xl mx-auto text-lg md:text-xl text-muted-foreground mb-8">
          {t('heroSubtitle')}
        </p>
        <div className="flex flex-col sm:flex-row flex-wrap justify-center gap-4">
          <Button asChild size="lg">
            <Link href="/courses">
              {t('browsePrivateClasses')} <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/tutoring">{t('browseTutoringBundles')}</Link>
          </Button>
        </div>
      </section>

      {/* Private Classes Section */}
      <section className="px-4 sm:px-6 lg:px-8">
        <div className="text-center">
            <h2 className="text-3xl md:text-4xl font-bold font-headline">{t('privateClassesTitle')}</h2>
            <p className="mt-4 text-lg text-muted-foreground">{t('privateClassesSubtitle')}</p>
        </div>
        {isLoading ? <CourseListSkeleton /> : (
            <>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8 mt-12">
                {privateCourses.slice(0, 3).map((course) => (
                  <CourseCard key={course.id} course={course} />
                ))}
              </div>
              <div className="text-center mt-12">
                  <Button asChild size="lg" variant="outline">
                      <Link href="/courses">{t('viewAllPrivateClasses')}</Link>
                  </Button>
              </div>
            </>
        )}
      </section>
      
      {/* Tutoring Bundles Section */}
      <section className="px-4 sm:px-6 lg:px-8">
        <div className="text-center">
            <h2 className="text-3xl md:text-4xl font-bold font-headline">{t('tutoringBundlesTitle')}</h2>
            <p className="mt-4 text-lg text-muted-foreground">{t('tutoringBundlesSubtitle')}</p>
        </div>
        {isLoading ? <CourseListSkeleton /> : (
          <>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8 mt-12">
              {tutoringBundles.slice(0, 3).map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
             <div className="text-center mt-12">
                <Button asChild size="lg" variant="outline">
                    <Link href="/tutoring">{t('viewAllTutoringBundles')}</Link>
                </Button>
            </div>
          </>
        )}
      </section>

      {/* Testimonials Section */}
      <section className="bg-secondary py-20">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl md:text-4xl font-bold font-headline">{t('successStoriesTitle')}</h2>
            <p className="mt-4 text-lg text-muted-foreground">{t('successStoriesSubtitle')}</p>
          </div>
          <div className="grid md:grid-cols-2 gap-8 mt-12">
            {testimonials.map((testimonial) => (
              <Card key={testimonial.name} className="bg-card flex flex-col h-full">
                <CardContent className="pt-6 flex-grow">
                  <p className="italic text-lg">"{testimonial.quote}"</p>
                </CardContent>
                <CardFooter>
                  <div className="flex items-center">
                    <div className="ml-4">
                      <p className="font-semibold">{testimonial.name}</p>
                      <p className="text-sm text-muted-foreground">{testimonial.course}</p>
                    </div>
                  </div>
                </CardFooter>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Become an Instructor Section */}
      <section className="py-20 md:pt-28 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-12 items-center">
            <div className="order-2 md:order-1">
                <h2 className="text-3xl md:text-4xl font-bold font-headline">{t('shareYourExpertise')}</h2>
                <p className="mt-4 text-lg text-muted-foreground">{t('shareExpertiseSubtitle')}</p>
                
                <ul className="space-y-4 mt-6 text-muted-foreground">
                    <li className="flex items-center gap-3">
                        <CheckCircle className="h-5 w-5 text-primary" />
                        <span>Set your own hours and work from anywhere.</span>
                    </li>
                    <li className="flex items-center gap-3">
                        <CheckCircle className="h-5 w-5 text-primary" />
                        <span>Build your reputation and grow your student base.</span>
                    </li>
                    <li className="flex items-center gap-3">
                        <CheckCircle className="h-5 w-5 text-primary" />
                        <span>Focus on what you do best: teaching.</span>
                    </li>
                </ul>

                <div className="mt-8">
                    <Button asChild size="lg">
                    <a href="https://docs.google.com/forms/d/e/1FAIpQLSfKsFHy1e1ETOQPI32DFCdnmRvGIWNvqg5em737_jyHCRXIhA/viewform?usp=dialog" target="_blank" rel="noopener noreferrer">
                        {t('becomeAnInstructor')} <ArrowRight className="ml-2 h-5 w-5" />
                    </a>
                    </Button>
                </div>
            </div>
             <div className="order-1 md:order-2">
                <Image 
                    src="https://images.unsplash.com/photo-1649920442906-3c8ef428fb6e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwyfHx0ZWFjaGVyJTIwYW5pbWF0aW9ufGVufDB8fHx8MTc1ODIyMjIwOHww&ixlib=rb-4.1.0&q=80&w=1080"
                    alt="An animated instructor teaching online"
                    width={600}
                    height={400}
                    className="rounded-lg shadow-xl"
                    data-ai-hint="instructor online class"
                />
            </div>
        </div>
      </section>

    </div>
  );
}
