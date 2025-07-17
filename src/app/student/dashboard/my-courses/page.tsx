// src/app/student/dashboard/my-courses/page.tsx
'use client';

import { useState, useEffect } from 'react';
import EnrolledCourseCard from '@/components/enrolled-course-card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { getCourseById } from '@/lib/courseService'; 
import type { Course } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';

type EnrolledCourseData = {
  courseId: string;
  progress: number;
  status: 'in-progress' | 'completed';
};

export default function MyCoursesPage() {
  const [enrolledCourses, setEnrolledCourses] = useState<{ course: Course; progress: number; status: string }[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    async function fetchEnrolledCourses() {
        setIsLoading(true);
        // Read enrolled course data from localStorage
        const enrolledCoursesJSON = localStorage.getItem('enrolledCourses');
        const enrolledCourseData: EnrolledCourseData[] = enrolledCoursesJSON ? JSON.parse(enrolledCoursesJSON) : [];

        const courses = await Promise.all(
            enrolledCourseData.map(async (enrolled) => {
                const courseDetails = await getCourseById(enrolled.courseId);
                return {
                    course: courseDetails!,
                    progress: enrolled.progress,
                    status: enrolled.status,
                }
            })
        );
        // Filter out any nulls in case a course wasn't found
        setEnrolledCourses(courses.filter(c => c.course));
        setIsLoading(false);
    }
    fetchEnrolledCourses();
  }, []);

  const inProgressCourses = enrolledCourses.filter(c => c.status === 'in-progress');
  const completedCourses = enrolledCourses.filter(c => c.status === 'completed');
  
  const CourseSkeleton = () => (
    <Card className="flex flex-col h-full overflow-hidden">
        <Skeleton className="h-40 w-full" />
        <CardContent className="p-6 pb-2">
            <Skeleton className="h-5 w-3/4 mb-2" />
            <Skeleton className="h-4 w-1/2" />
        </CardContent>
        <CardFooter className="p-6 pt-2">
            <Skeleton className="h-10 w-full" />
        </CardFooter>
    </Card>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-headline">My Courses</h1>
        <p className="text-muted-foreground mt-1">
          Continue your learning journey and access all your course materials.
        </p>
      </div>

      <Tabs defaultValue="in-progress" className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-md">
          <TabsTrigger value="in-progress">In Progress</TabsTrigger>
          <TabsTrigger value="completed">Completed</TabsTrigger>
        </TabsList>
        <TabsContent value="in-progress">
          {isLoading ? (
             <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
                {[...Array(2)].map((_, i) => <CourseSkeleton key={i} />)}
            </div>
          ) : inProgressCourses.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
              {inProgressCourses.map(({ course, progress }) => (
                <EnrolledCourseCard key={course.id} course={course} progress={progress} />
              ))}
            </div>
          ) : (
             <div className="text-center py-20 bg-card rounded-lg mt-6">
                <CardHeader>
                    <CardTitle>No Courses In Progress</CardTitle>
                    <CardContent>
                        <p className="mt-2 text-muted-foreground">Enroll in a course to get started!</p>
                    </CardContent>
                </CardHeader>
            </div>
          )}
        </TabsContent>
        <TabsContent value="completed">
           {isLoading ? (
             <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
                <CourseSkeleton />
            </div>
          ) : completedCourses.length > 0 ? (
             <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
              {completedCourses.map(({ course, progress }) => (
                <EnrolledCourseCard key={course.id} course={course} progress={progress} />
              ))}
            </div>
          ) : (
             <div className="text-center py-20 bg-card rounded-lg mt-6">
                <CardHeader>
                    <CardTitle>No Completed Courses</CardTitle>
                    <CardContent>
                      <p className="mt-2 text-muted-foreground">Finish a course to see it here.</p>
                    </CardContent>
                </CardHeader>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
