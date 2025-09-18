// src/app/instructor/dashboard/courses/page.tsx
"use client"
import Link from "next/link";
import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PlusCircle, Edit, Trash2, Loader2 } from "lucide-react";
import { Course } from "@/lib/types";
import { getCoursesByInstructor, deleteCourse } from "@/lib/courseService";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { onAuthStateChanged, type User } from "firebase/auth";
import { auth } from "@/lib/firebase";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { useToast } from "@/hooks/use-toast";

const CourseGrid = ({ courses, onDeleteClick }: { courses: Course[], onDeleteClick: (course: Course) => void }) => (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map(course => (
        <Card key={course.id} className="flex flex-col">
            <CardHeader>
                <div className="flex flex-wrap gap-1">
                    {course.tags?.slice(0, 3).map(tag => (
                        <Badge key={tag} variant="secondary" className="w-fit">{tag}</Badge>
                    ))}
                </div>
                <CardTitle className="font-headline text-lg !mt-2">{course.title}</CardTitle>
            </CardHeader>
            <CardContent className="flex-grow">
                <p className="text-sm text-muted-foreground line-clamp-2">{course.subtitle}</p>
            </CardContent>
            <CardFooter className="flex gap-2">
                <Button variant="outline" size="sm" className="w-full" asChild>
                <Link href={`/instructor/courses/${course.id}/edit`}>
                    <Edit className="mr-2 h-4 w-4" />
                    Edit
                </Link>
                </Button>
                <Button variant="destructive" size="sm" className="w-full" onClick={() => onDeleteClick(course)}>
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                </Button>
            </CardFooter>
        </Card>
        ))}
    </div>
);


export default function CoursesPage() {
  const [instructorCourses, setInstructorCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [courseToDelete, setCourseToDelete] = useState<Course | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        fetchCourses(currentUser.uid);
      } else {
        setIsLoading(false);
        setInstructorCourses([]);
      }
    });

    async function fetchCourses(instructorId: string) {
      setIsLoading(true);
      try {
        const courses = await getCoursesByInstructor(instructorId);
        setInstructorCourses(courses);
      } catch (error) {
        console.error("Failed to fetch instructor courses:", error);
        setInstructorCourses([]);
      } finally {
        setIsLoading(false);
      }
    }
    
    return () => unsubscribe();
  }, []);

  const { privateCourses, tutoringBundles, groupCourses } = useMemo(() => {
    const privateClass = instructorCourses.filter(c => c.format === 'Private Class');
    const tutoring = instructorCourses.filter(c => c.format === 'Tutoring Bundle');
    const group = instructorCourses.filter(c => c.format === 'Group Course');
    return { privateCourses: privateClass, tutoringBundles: tutoring, groupCourses: group };
  }, [instructorCourses]);

  const handleDeleteClick = (course: Course) => {
    setCourseToDelete(course);
  };

  const handleConfirmDelete = async () => {
    if (!courseToDelete) return;

    setIsDeleting(true);
    try {
      await deleteCourse(courseToDelete.id);
      setInstructorCourses(prevCourses => prevCourses.filter(c => c.id !== courseToDelete.id));
      toast({
        title: "Course Deleted",
        description: `"${courseToDelete.title}" has been successfully deleted.`,
      });
    } catch (error) {
      console.error("Failed to delete course:", error);
      toast({
        title: "Deletion Failed",
        description: "Could not delete the course. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
      setCourseToDelete(null);
    }
  };


  if (isLoading) {
    return (
        <div className="flex justify-center items-center h-full">
            <Loader2 className="h-8 w-8 animate-spin" />
        </div>
    );
  }

  if (!user) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-semibold">Please Log In</h2>
        <p className="mt-2 text-muted-foreground">You need to be logged in to view your courses.</p>
        <Button asChild className="mt-4">
            <Link href="/instructor/login">Go to Login</Link>
        </Button>
      </div>
    );
  }
  
  const hasCourses = instructorCourses.length > 0;

  return (
    <>
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">My Courses</h1>
        <p className="text-muted-foreground mt-1">Manage your course offerings.</p>
      </div>

      {hasCourses ? (
        <div className="space-y-12">
            <section>
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-2xl font-bold font-headline">Courses</h2>
                    <Button asChild variant="outline">
                        <Link href="/instructor/add-one-on-one-course"><PlusCircle className="mr-2 h-4 w-4"/> Add New Course</Link>
                    </Button>
                </div>
                {privateCourses.length > 0 ? (
                    <CourseGrid courses={privateCourses} onDeleteClick={handleDeleteClick} />
                ) : (
                    <Card className="text-center py-12"><CardContent><p className="text-muted-foreground">No courses created yet.</p></CardContent></Card>
                )}
            </section>

            <section>
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-2xl font-bold font-headline">Tutoring Sessions</h2>
                     <Button asChild variant="outline">
                        <Link href="/instructor/add-tutoring-bundle"><PlusCircle className="mr-2 h-4 w-4"/> Add New Sessions</Link>
                    </Button>
                </div>
                {tutoringBundles.length > 0 ? (
                    <CourseGrid courses={tutoringBundles} onDeleteClick={handleDeleteClick} />
                ) : (
                    <Card className="text-center py-12"><CardContent><p className="text-muted-foreground">No tutoring sessions created yet.</p></CardContent></Card>
                )}
            </section>
        </div>
      ) : (
        <Card className="text-center py-12">
            <CardContent className="space-y-4">
                <h2 className="text-2xl font-semibold">No Courses Found</h2>
                <p className="mt-2 text-muted-foreground">Create your first course to get started.</p>
                 <div className="flex flex-col sm:flex-row justify-center gap-4 mt-4">
                    <Button asChild>
                        <Link href="/instructor/add-one-on-one-course">
                            <PlusCircle className="mr-2 h-4 w-4" />
                            Add Course
                        </Link>
                    </Button>
                     <Button asChild variant="secondary">
                        <Link href="/instructor/add-tutoring-bundle">
                            <PlusCircle className="mr-2 h-4 w-4" />
                            Add Tutoring Sessions
                        </Link>
                    </Button>
                 </div>
            </CardContent>
        </Card>
      )}
    </div>
    <AlertDialog open={!!courseToDelete} onOpenChange={(open) => !open && setCourseToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the course
              <span className="font-bold"> "{courseToDelete?.title}"</span> and remove it from the platform.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setCourseToDelete(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDelete} disabled={isDeleting}>
              {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Continue
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
