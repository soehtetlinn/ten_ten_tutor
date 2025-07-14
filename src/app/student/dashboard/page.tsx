// src/app/student/dashboard/page.tsx
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { BookCopy, MessageSquare, Award, ArrowRight, Calendar } from "lucide-react";

export default function StudentDashboardPage() {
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
              <Link href="#">Open Chat <ArrowRight className="ml-2" /></Link>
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
              <Link href="#">View Rewards <ArrowRight className="ml-2" /></Link>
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
