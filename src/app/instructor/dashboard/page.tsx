// src/app/instructor/dashboard/page.tsx
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { User, BookCopy, Calendar, ArrowRight } from "lucide-react";

export default function InstructorDashboardPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">Instructor Dashboard</h1>
        <p className="text-muted-foreground mt-1">Welcome back! Here's your mission control.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="font-headline">My Profile</CardTitle>
              <User className="h-6 w-6 text-muted-foreground" />
            </div>
            <CardDescription>Keep your public instructor profile up-to-date.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/instructor/dashboard/profile">Edit Profile <ArrowRight className="ml-2" /></Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
                <CardTitle className="font-headline">My Courses</CardTitle>
                <BookCopy className="h-6 w-6 text-muted-foreground" />
            </div>
            <CardDescription>Manage your course offerings and add new ones.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/instructor/dashboard/courses">Manage Courses <ArrowRight className="ml-2" /></Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
             <div className="flex items-center justify-between">
                <CardTitle className="font-headline">My Availability</CardTitle>
                <Calendar className="h-6 w-6 text-muted-foreground" />
            </div>
            <CardDescription>Set your teaching schedule for students to book.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/instructor/dashboard/availability">Set Availability <ArrowRight className="ml-2" /></Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}