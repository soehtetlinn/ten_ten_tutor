// src/app/student/dashboard/page.tsx
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { BookCopy, MessageSquare, Award, ArrowRight, Calendar, Bell } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { getStudentById } from "@/lib/studentService";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useState, useEffect } from "react";

export default function StudentDashboardPage() {
  const { toast } = useToast();
  const [user, setUser] = useState(auth.currentUser);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">Student Dashboard</h1>
        <p className="text-muted-foreground mt-1">Welcome! Let's get learning.</p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="font-headline">My Courses</CardTitle>
              <BookCopy className="h-6 w-6 text-muted-foreground" />
            </div>
            <CardDescription>View your enrolled courses, progress, and materials.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/student/dashboard/my-courses">View My Courses <ArrowRight className="ml-2" /></Link>
            </Button>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="font-headline">My Calendar</CardTitle>
              <Calendar className="h-6 w-6 text-muted-foreground" />
            </div>
            <CardDescription>View your upcoming class schedule.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/student/dashboard/calendar">View Calendar <ArrowRight className="ml-2" /></Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
                <CardTitle className="font-headline">Chat</CardTitle>
                <MessageSquare className="h-6 w-6 text-muted-foreground" />
            </div>
            <CardDescription>Talk directly with your instructors.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/student/dashboard/chat">Open Chat <ArrowRight className="ml-2" /></Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
             <div className="flex items-center justify-between">
                <CardTitle className="font-headline">My Rewards</CardTitle>
                <Award className="h-6 w-6 text-muted-foreground" />
            </div>
            <CardDescription>Check your points and redeem rewards.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/student/dashboard/rewards">View Rewards <ArrowRight className="ml-2" /></Link>
            </Button>
          </CardContent>
        </Card>
      </div>
       <div className="text-center pt-8">
          <h2 className="text-2xl font-bold font-headline mb-4">Ready to learn something new?</h2>
          <Button asChild size="lg">
              <Link href="/courses">Browse All Courses</Link>
          </Button>
      </div>
    </div>
  );
}
