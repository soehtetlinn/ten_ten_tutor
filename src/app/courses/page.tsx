// src/app/courses/page.tsx
'use client';
import { useState, useEffect, useMemo, Suspense } from 'react';
import type { Course } from '@/lib/types';
import CourseCard from '@/components/course-card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { getAllCourses } from '@/lib/courseService';
import { Card, CardContent } from '@/components/ui/card';
import { useSearchParams, useRouter } from 'next/navigation';

const testPrepDepartments = ['SAT', 'GED', 'IGCSE', 'IELTS'];

function CoursesPageContent() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // State for filter inputs will now directly drive the filtering
  const [searchTerm, setSearchTerm] = useState('');
  const [department, setDepartment] = useState(searchParams.get('department') || 'all');

  useEffect(() => {
    async function fetchCourses() {
      setIsLoading(true);
      try {
        const fetchedCourses = await getAllCourses();
        if (fetchedCourses) {
          // Only show Private courses on this page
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
  
  // Update department from URL params
  useEffect(() => {
      setDepartment(searchParams.get('department') || 'all');
  }, [searchParams]);


  const filteredAndSortedCourses = useMemo(() => {
    let filtered = courses.filter(course => {
      return (
        (course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
         course.description.toLowerCase().includes(searchTerm.toLowerCase())) &&
        (department === 'all' || course.department === department)
      );
    });

    // Default sort by newest, assuming newer courses have higher IDs for now.
    // In a real app, you'd sort by a createdAt timestamp.
    filtered.sort((a, b) => parseInt(b.id, 10) - parseInt(a.id, 10));

    return filtered;
  }, [courses, searchTerm, department]);
  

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
                    <Select value={department} onValueChange={setDepartment} disabled={isLoading}>
                        <SelectTrigger>
                            <SelectValue placeholder="All Departments" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Departments</SelectItem>
                            {testPrepDepartments.map((dep, index) => <SelectItem key={`${dep}-${index}`} value={dep}>{dep}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </div>
            </CardContent>
        </Card>

        {isLoading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {[...Array(6)].map((_, i) => <CourseSkeleton key={i} />)}
            </div>
        ) : filteredAndSortedCourses.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredAndSortedCourses.map((course) => (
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
