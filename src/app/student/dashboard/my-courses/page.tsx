// src/app/student/dashboard/my-courses/page.tsx
'use client';

import { courses } from '@/lib/mock-data';
import EnrolledCourseCard from '@/components/enrolled-course-card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

// In a real app, this data would come from the user's profile in the database.
// For now, we'll pretend the student is enrolled in the first two courses.
const enrolledCourses = [
  { course: courses[0], progress: 66, status: 'in-progress' },
  { course: courses[1], progress: 20, status: 'in-progress' },
  { course: courses[3], progress: 100, status: 'completed' },
];

export default function MyCoursesPage() {
  const inProgressCourses = enrolledCourses.filter(c => c.status === 'in-progress');
  const completedCourses = enrolledCourses.filter(c => c.status === 'completed');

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
          {inProgressCourses.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
              {inProgressCourses.map(({ course, progress }) => (
                <EnrolledCourseCard key={course.id} course={course} progress={progress} />
              ))}
            </div>
          ) : (
             <div className="text-center py-20 bg-card rounded-lg mt-6">
                <h2 className="text-2xl font-semibold">No Courses In Progress</h2>
                <p className="mt-2 text-muted-foreground">Enroll in a course to get started!</p>
            </div>
          )}
        </TabsContent>
        <TabsContent value="completed">
           {completedCourses.length > 0 ? (
             <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
              {completedCourses.map(({ course, progress }) => (
                <EnrolledCourseCard key={course.id} course={course} progress={progress} />
              ))}
            </div>
          ) : (
             <div className="text-center py-20 bg-card rounded-lg mt-6">
                <h2 className="text-2xl font-semibold">No Completed Courses</h2>
                <p className="mt-2 text-muted-foreground">Finish a course to see it here.</p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
