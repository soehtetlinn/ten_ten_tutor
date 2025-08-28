
// src/app/courses/page.tsx
'use client';
import { useState, useEffect, useMemo, Suspense } from 'react';
import type { Course } from '@/lib/types';
import CourseCard from '@/components/course-card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SelectGroup, SelectLabel } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { getAllCourses } from '@/lib/courseService';
import { Card, CardContent } from '@/components/ui/card';
import { useSearchParams, useRouter } from 'next/navigation';
import { courseCategories } from '@/lib/course-categories';

function CoursesPageContent() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [subject, setSubject] = useState(searchParams.get('subject') || 'all');

  useEffect(() => {
    async function fetchCourses() {
      setIsLoading(true);
      try {
        const fetchedCourses = await getAllCourses();
        if (fetchedCourses) {
          setCourses(fetchedCourses.filter(c => c.format === 'Private Class'));
        } else {
          setCourses([]);
        }
      } catch (error) {
          console.error("Failed to fetch courses:", error);
          setCourses([]);
      } finally {
        setIsLoading(false);
      }
    }
    fetchCourses();
  }, []);
  
  // Update subject from URL params
  useEffect(() => {
      setSubject(searchParams.get('subject') || 'all');
  }, [searchParams]);


  const filteredCourses = useMemo(() => {
    let filtered = courses.filter(course => {
      return (
        (course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
         course.subtitle.toLowerCase().includes(searchTerm.toLowerCase())) &&
        (subject === 'all' || course.subject === subject)
      );
    });
    return filtered;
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
                        placeholder="Search by keyword..."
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
                <h2 className="text-2xl font-semibold">No Courses Found</h2>
                <p className="mt-2 text-muted-foreground">Try adjusting your filters or check if courses have been added to the database.</p>
            </div>
        )}
    </>
  );
}


export default function BrowseCoursesPage() {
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
        <h1 className="text-4xl md:text-5xl font-bold font-headline">Explore Private Classes</h1>
        <p className="mt-4 text-lg text-muted-foreground">Find the perfect fixed-structure course to achieve your goals.</p>
      </div>
      <Suspense fallback={
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(6)].map((_, i) => <CourseSkeleton key={i} />)}
         </div>
      }>
        <CoursesPageContent />
      </Suspense>
    </div>
  );
}
