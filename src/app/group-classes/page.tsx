// src/app/group-classes/page.tsx
'use client';
import { useState, useEffect, useMemo } from 'react';
import type { Course } from '@/lib/types';
import CourseCard from '@/components/course-card';
import { Skeleton } from '@/components/ui/skeleton';
import { getAllCourses } from '@/lib/courseService';
import { Card, CardContent } from '@/components/ui/card';
import { Users2 } from 'lucide-react';

export default function GroupClassesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchCourses() {
      setIsLoading(true);
      try {
        const fetchedCourses = await getAllCourses();
        if (fetchedCourses) {
          setCourses(fetchedCourses);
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

  const groupCourses = useMemo(() => {
    return courses.filter(course => course.format === 'Group Course');
  }, [courses]);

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
        <Users2 className="mx-auto h-12 w-12 text-primary mb-4" />
        <h1 className="text-4xl md:text-5xl font-bold font-headline">Live Group Classes</h1>
        <p className="mt-4 text-lg text-muted-foreground">Join scheduled classes with a group of peers and an expert instructor.</p>
      </div>

      {isLoading ? (
         <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(6)].map((_, i) => <CourseSkeleton key={i} />)}
         </div>
      ) : groupCourses.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {groupCourses.map((course) => (
                <CourseCard key={course.id} course={course} />
            ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-card rounded-lg">
            <h2 className="text-2xl font-semibold">No Group Classes Found</h2>
            <p className="mt-2 text-muted-foreground">Check back later for new group class schedules.</p>
        </div>
      )}
    </div>
  );
}
