// src/app/admin/dashboard/courses/page.tsx
"use client"
import Link from "next/link";
import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PlusCircle, Edit, Trash2 } from "lucide-react";
import { Course } from "@/lib/types";
import { getAllCourses } from "@/lib/courseService";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";

export default function AdminCoursesPage() {
  const [allCourses, setAllCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchCourses() {
      setIsLoading(true);
      try {
        const courses = await getAllCourses();
        setAllCourses(courses);
      } catch (error) {
        console.error("Failed to fetch courses:", error);
        setAllCourses([]);
      } finally {
        setIsLoading(false);
      }
    }
    fetchCourses();
  }, []);

  const CourseSkeleton = () => (
    <Card className="flex flex-col">
      <Skeleton className="h-40 w-full rounded-t-lg" />
      <div className="p-4 space-y-2">
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-4 w-1/4" />
      </div>
       <div className="p-4 flex gap-2">
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
      </div>
    </Card>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-headline">Manage Courses</h1>
          <p className="text-muted-foreground mt-1">Manage all course offerings on the platform.</p>
        </div>
        <Button asChild>
          <Link href="/admin/dashboard/courses/new">
            <PlusCircle className="mr-2 h-4 w-4" />
            Add New Course
          </Link>
        </Button>
      </div>

      {isLoading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => <CourseSkeleton key={i} />)}
        </div>
      ) : allCourses.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {allCourses.map(course => (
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
                <div className="flex justify-between items-start">
                    <Badge variant="secondary">{course.subject}</Badge>
                    <p className="text-xs text-muted-foreground">by {course.instructor.name}</p>
                </div>
                <h3 className="font-bold font-headline text-lg mt-2">{course.title}</h3>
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
      ) : (
        <Card className="text-center py-12">
            <CardContent>
                <h2 className="text-2xl font-semibold">No Courses Found</h2>
                <p className="mt-2 text-muted-foreground">Click "Add New Course" to get started.</p>
            </CardContent>
        </Card>
      )}
    </div>
  );
}
