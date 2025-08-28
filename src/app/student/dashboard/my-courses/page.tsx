// src/app/student/dashboard/my-courses/page.tsx
"use client";

import { useState, useEffect } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { getCoursesByIds } from '@/lib/courseService';
import type { Course } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import Link from 'next/link';
import Image from 'next/image';
import { Loader2, BookOpen } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

type EnrolledCourseInfo = {
    courseId: string;
    progress: number;
    status: 'in-progress' | 'completed';
};

export default function MyCoursesPage() {
    const [user, setUser] = useState<User | null>(null);
    const [enrolledCourses, setEnrolledCourses] = useState<Course[]>([]);
    const [enrolledCourseInfo, setEnrolledCourseInfo] = useState<EnrolledCourseInfo[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
            if (currentUser) {
                setUser(currentUser);
                const storageKey = `enrolledCourses_${currentUser.uid}`;
                const storedInfo: EnrolledCourseInfo[] = JSON.parse(localStorage.getItem(storageKey) || '[]');
                setEnrolledCourseInfo(storedInfo);

                if (storedInfo.length > 0) {
                    const courseIds = storedInfo.map(c => c.courseId);
                    const courses = await getCoursesByIds(courseIds);
                    setEnrolledCourses(courses);
                }
            } else {
                setUser(null);
                setEnrolledCourses([]);
                setEnrolledCourseInfo([]);
            }
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, []);

    if (isLoading) {
        return <div className="flex h-screen items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }

    if (!user) {
        return (
            <div className="flex flex-col h-screen items-center justify-center text-center">
                <h2 className="text-2xl font-semibold">Please Log In</h2>
                <p className="mt-2 text-muted-foreground">You need to be logged in to view your enrolled courses.</p>
                <Button asChild className="mt-4"><Link href="/student/login">Go to Login</Link></Button>
            </div>
        );
    }
    
    const getCourseInfo = (courseId: string) => {
        return enrolledCourseInfo.find(info => info.courseId === courseId);
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold font-headline">My Courses</h1>
                <p className="text-muted-foreground mt-1">Continue your learning journey.</p>
            </div>

            {enrolledCourses.length > 0 ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {enrolledCourses.map(course => {
                        const info = getCourseInfo(course.id);
                        return (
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
                                <p className="text-sm text-muted-foreground mt-1">by {course.instructor.name}</p>
                                
                                {info && info.status === 'in-progress' && (
                                    <div className="mt-4">
                                        <Progress value={info.progress} className="h-2" />
                                        <p className="text-xs text-muted-foreground mt-1">{info.progress}% complete</p>
                                    </div>
                                )}
                                </CardContent>
                                <CardFooter>
                                     <Button asChild className="w-full">
                                        <Link href={`/student/dashboard/my-courses/${course.id}`}>
                                            {info?.status === 'completed' ? 'Review Course' : 'Continue Learning'}
                                        </Link>
                                    </Button>
                                </CardFooter>
                            </Card>
                        )
                    })}
                </div>
            ) : (
                <Card className="text-center py-20 col-span-full">
                    <CardHeader>
                        <BookOpen className="mx-auto h-12 w-12 text-muted-foreground" />
                        <CardTitle className="mt-4">No Courses Yet</CardTitle>
                        <CardDescription>You haven't enrolled in any courses.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button asChild>
                            <Link href="/courses">Browse Courses</Link>
                        </Button>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
