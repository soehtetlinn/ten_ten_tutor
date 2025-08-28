// src/app/instructor/dashboard/courses/page.tsx
"use client"
import Link from "next/link";
import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PlusCircle, Edit, Trash2, Loader2 } from "lucide-react";
import { Course } from "@/lib/types";
import { getCoursesByInstructor } from "@/lib/courseService";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { onAuthStateChanged, type User } from "firebase/auth";
import { auth } from "@/lib/firebase";

const CourseGrid = ({ courses }: { courses: Course[] }) => (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map(course => (
        <Card key={course.id} className="flex flex-col">
            <CardHeader className="p-0">
                <Image
                src={course.imageUrl}
                alt={course.title}
                width={400}
                height={200}
                className="w-full h-40 object-cover rounded-t-lg"
                />
            </CardHeader>
            <CardContent className="pt-4 flex-grow">
            <Badge variant="secondary" className="mb-2">{course.format}</Badge>
            <h3 className="font-bold font-headline text-lg">{course.title}</h3>
            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{course.subtitle}</p>
            </CardContent>
            <CardFooter className="flex gap-2">
                <Button variant="outline" size="sm" className="w-full" asChild>
                <Link href={`/instructor/courses/${course.id}/edit`}>
                    <Edit className="mr-2 h-4 w-4" />
                    Edit
                </Link>
                </Button>
                <Button variant="destructive" size="sm" className="w-full">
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

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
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


  if (isLoading) {
    return (
        <div className="flex justify-center items-center h-[calc(100vh-10rem)]">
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
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">My Courses</h1>
        <p className="text-muted-foreground mt-1">Manage your course offerings.</p>
      </div>

      {hasCourses ? (
        <div className="space-y-12">
            <section>
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-2xl font-bold font-headline">Private Classes</h2>
                    <Button asChild variant="outline">
                        <Link href="/instructor/add-one-on-one-course"><PlusCircle className="mr-2 h-4 w-4"/> Add New Private Class</Link>
                    </Button>
                </div>
                {privateCourses.length > 0 ? (
                    <CourseGrid courses={privateCourses} />
                ) : (
                    <Card className="text-center py-12"><CardContent><p className="text-muted-foreground">No private classes created yet.</p></CardContent></Card>
                )}
            </section>

            <section>
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-2xl font-bold font-headline">Tutoring Bundles</h2>
                     <Button asChild variant="outline">
                        <Link href="/instructor/add-tutoring-bundle"><PlusCircle className="mr-2 h-4 w-4"/> Add New Tutoring Bundle</Link>
                    </Button>
                </div>
                {tutoringBundles.length > 0 ? (
                    <CourseGrid courses={tutoringBundles} />
                ) : (
                    <Card className="text-center py-12"><CardContent><p className="text-muted-foreground">No tutoring bundles created yet.</p></CardContent></Card>
                )}
            </section>

             <section>
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-2xl font-bold font-headline">Live Group Classes</h2>
                     <Button asChild variant="outline">
                        <Link href="/instructor/add-tutoring-bundle"><PlusCircle className="mr-2 h-4 w-4"/> Add Tutoring Class</Link>
                    </Button>
                </div>
                {groupCourses.length > 0 ? (
                    <CourseGrid courses={groupCourses} />
                ) : (
                    <Card className="text-center py-12"><CardContent><p className="text-muted-foreground">No group classes created yet.</p></CardContent></Card>
                )}
            </section>
        </div>
      ) : (
        <Card className="text-center py-12">
            <CardContent className="space-y-4">
                <h2 className="text-2xl font-semibold">No Courses Found</h2>
                <p className="mt-2 text-muted-foreground">Create your first course to get started.</p>
                 <div className="flex justify-center gap-4 mt-4">
                    <Button asChild>
                        <Link href="/instructor/add-one-on-one-course">
                            <PlusCircle className="mr-2 h-4 w-4" />
                            Add Private Class
                        </Link>
                    </Button>
                     <Button asChild variant="secondary">
                        <Link href="/instructor/add-tutoring-bundle">
                            <PlusCircle className="mr-2 h-4 w-4" />
                            Add Tutoring Class
                        </Link>
                    </Button>
                 </div>
            </CardContent>
        </Card>
      )}
    </div>
  );
}
