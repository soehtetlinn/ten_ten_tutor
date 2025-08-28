
// src/app/tutoring/page.tsx
'use client';
import { useState, useEffect, useMemo, Suspense } from 'react';
import type { Course } from '@/lib/types';
import CourseCard from '@/components/course-card';
import { Skeleton } from '@/components/ui/skeleton';
import { getAllCourses } from '@/lib/courseService';
import { BookUser } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SelectGroup, SelectLabel } from '@/components/ui/select';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { courseCategories } from '@/lib/course-categories';

function TutoringPageContent() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [subject, setSubject] = useState(searchParams.get('subject') || 'all');

  useEffect(() => {
    async function fetchData() {
      setIsLoading(true);
      try {
        const fetchedCourses = await getAllCourses();
        setCourses(fetchedCourses.filter(c => c.format === 'Tutoring Bundle'));
      } catch (error) {
          console.error("Failed to fetch data:", error);
          setCourses([]);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, []);

  
  // Effect to update filters when URL search param changes
  useEffect(() => {
      const subjectParam = searchParams.get('subject') || 'all';
      setSubject(subjectParam);
  }, [searchParams]);

  const filteredCourses = useMemo(() => {
    return courses.filter(course => {
      return (
        (course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
         course.subtitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
         course.instructor.name.toLowerCase().includes(searchTerm.toLowerCase())) &&
        (subject === 'all' || course.subject === subject)
      );
    });
  }, [courses, searchTerm, subject]);
  

  const CourseSkeleton = () => (
    <div className="flex flex-col space-y-3">
      <Skeleton className="h-[200px] w-full rounded-xl" />
      <div className="space-y-2">
        <Skeleton className="h-4 w-1/4" />
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </div>
    </div>
  );

  return (
    <>
      <Card className="mb-8">
            <CardContent className="p-4 md:p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                        placeholder="Search bundles by keyword or instructor..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <Select value={subject} onValueChange={setSubject} disabled={isLoading}>
                        <SelectTrigger>
                            <SelectValue placeholder="All Subjects" />
                        </SelectTrigger>
                        <SelectContent>
                             <SelectItem value="all">All Subjects</SelectItem>
                            {Object.entries(courseCategories).map(([category, subjects]) => (
                                <SelectGroup key={category}>
                                    <SelectLabel className="text-base font-bold mt-2">{category}</SelectLabel>
                                    {subjects.map(sub => (
                                        <SelectItem key={sub} value={sub}>{sub}</SelectItem>
                                    ))}
                                </SelectGroup>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </CardContent>
        </Card>

        {isLoading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {[...Array(6)].map((_, i) => <CourseSkeleton key={i} />)}
            </div>
        ) : filteredCourses.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredCourses.map((course) => (
                    <CourseCard key={course.id} course={course} />
                ))}
            </div>
        ) : (
            <div className="text-center py-20 bg-card rounded-lg">
                <h2 className="text-2xl font-semibold">No Tutoring Bundles Found</h2>
                <p className="mt-2 text-muted-foreground">Try adjusting your filters or check back later for new tutoring options.</p>
            </div>
        )}
    </>
  );
}


export default function BrowseTutoringPage() {
    const CourseSkeleton = () => (
        <div className="flex flex-col space-y-3">
          <Skeleton className="h-[200px] w-full rounded-xl" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-1/4" />
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        </div>
      );

  return (
    <div className="container max-w-screen-xl py-12 px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-12">
        <BookUser className="mx-auto h-12 w-12 text-primary mb-4" />
        <h1 className="text-4xl md:text-5xl font-bold font-headline">Tutoring Bundles</h1>
        <p className="mt-4 text-lg text-muted-foreground">Get flexible 1-on-1 help sessions for homework, exam prep, or specific topics.</p>
      </div>
      <Suspense fallback={
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(6)].map((_, i) => <CourseSkeleton key={i} />)}
         </div>
      }>
        <TutoringPageContent />
      </Suspense>
    </div>
  );
}
