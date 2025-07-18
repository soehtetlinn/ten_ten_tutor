// src/app/instructor/dashboard/page.tsx
"use client";

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { User, BookCopy, Calendar, ArrowRight, DollarSign, Users, Clock, Check, X } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';


// Mock data for the dashboard
const dashboardData = {
    revenueThisMonth: 450.00,
    totalStudents: 12,
    coursesOffered: 3,
    upcomingAppointments: [
        { id: 1, studentName: "Aye Chan", studentAvatar: "https://placehold.co/100x100.png", courseTitle: "SAT Math Masterclass", time: "Tomorrow, 10:00 AM" },
        { id: 2, studentName: "Min Htet", studentAvatar: "https://placehold.co/100x100.png", courseTitle: "IELTS Writing Boost", time: "Tomorrow, 2:00 PM" },
        { id: 3, studentName: "Thiri Aung", studentAvatar: "https://placehold.co/100x100.png", courseTitle: "SAT Math Masterclass", time: "July 28, 9:00 AM" },
    ],
    pendingAppointments: [
        { id: 4, studentName: "Kaung Myat", studentAvatar: "https://placehold.co/100x100.png", courseTitle: "Calculus I Tutoring", time: "July 29, 4:00 PM" },
    ]
}


const DashboardContent = () => (
  <div className="space-y-8">
    <div>
      <h1 className="text-2xl md:text-3xl font-bold font-headline">Instructor Dashboard</h1>
      <p className="text-muted-foreground mt-1">Welcome back! Here's your mission control.</p>
    </div>

    <div className="grid md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Revenue (This Month)</CardTitle>
            <DollarSign className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${dashboardData.revenueThisMonth.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">+20.1% from last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Students</CardTitle>
            <Users className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+{dashboardData.totalStudents}</div>
            <p className="text-xs text-muted-foreground">3 currently active</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Courses Offered</CardTitle>
            <BookCopy className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboardData.coursesOffered}</div>
            <p className="text-xs text-muted-foreground">1 new course this month</p>
          </CardContent>
        </Card>
    </div>

     <div className="grid md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="font-headline">My Courses</CardTitle>
              <BookCopy className="h-6 w-6 text-muted-foreground" />
            </div>
            <CardDescription>Add, view, and edit your course offerings.</CardDescription>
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
            <CardDescription>Set your teaching hours and manage appointments.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/instructor/dashboard/availability">Set Availability <ArrowRight className="ml-2" /></Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
             <div className="flex items-center justify-between">
                <CardTitle className="font-headline">My Earnings</CardTitle>
                <DollarSign className="h-6 w-6 text-muted-foreground" />
            </div>
            <CardDescription>Track your earnings and manage payouts.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/instructor/dashboard/earnings">View Earnings <ArrowRight className="ml-2" /></Link>
            </Button>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
             <div className="flex items-center justify-between">
                <CardTitle className="font-headline">My Profile</CardTitle>
                <User className="h-6 w-6 text-muted-foreground" />
            </div>
            <CardDescription>Update your public instructor profile.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/instructor/dashboard/settings">Edit Profile <ArrowRight className="ml-2" /></Link>
            </Button>
          </CardContent>
        </Card>
      </div>

    <div className="grid lg:grid-cols-3 gap-6">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Upcoming Appointments</CardTitle>
          <CardDescription>Your next scheduled classes.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {dashboardData.upcomingAppointments.map(appt => (
              <div key={appt.id} className="flex items-center gap-4 p-2 rounded-lg hover:bg-secondary/50">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={appt.studentAvatar} data-ai-hint="person" />
                  <AvatarFallback>{appt.studentName.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="font-semibold">{appt.studentName}</p>
                  <p className="text-sm text-muted-foreground">{appt.courseTitle}</p>
                </div>
                <div className="text-right">
                    <p className="text-sm font-medium">{appt.time}</p>
                    <Badge variant="secondary" className="mt-1">Confirmed</Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Pending Appointments</CardTitle>
             <CardDescription>New requests to approve.</CardDescription>
          </CardHeader>
          <CardContent>
             {dashboardData.pendingAppointments.length > 0 ? (
                 <div className="space-y-4">
                    {dashboardData.pendingAppointments.map(appt => (
                      <div key={appt.id} className="flex flex-col gap-3 p-3 rounded-lg bg-secondary">
                        <div className="flex items-center gap-3">
                           <Avatar className="h-10 w-10">
                            <AvatarImage src={appt.studentAvatar} data-ai-hint="person" />
                            <AvatarFallback>{appt.studentName.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <p className="font-semibold">{appt.studentName}</p>
                            <p className="text-sm text-muted-foreground">{appt.courseTitle}</p>
                          </div>
                        </div>
                        <p className="text-sm text-center font-medium py-1">{appt.time}</p>
                        <div className="flex gap-2">
                           <Button size="sm" variant="outline" className="w-full"><Check size={16} className="text-green-500 mr-2"/> Approve</Button>
                           <Button size="sm" variant="destructive" className="w-full"><X size={16} className="mr-2"/> Decline</Button>
                        </div>
                      </div>
                    ))}
                  </div>
             ) : (
                <p className="text-sm text-muted-foreground text-center py-4">No pending requests.</p>
             )}
          </CardContent>
        </Card>
      </div>
    </div>
  </div>
);

export default function InstructorDashboardPage() {
  return <DashboardContent />;
}
