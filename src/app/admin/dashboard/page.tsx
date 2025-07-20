
// src/app/admin/dashboard/page.tsx
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Users, BookCopy, ArrowRight, Bell } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { getStudentById } from "@/lib/studentService";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useState, useEffect } from "react";

export default function AdminDashboardPage() {
  const { toast } = useToast();
  const [user, setUser] = useState(auth.currentUser);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  const handleSendTestNotification = async () => {
    // This is a simplified example. In a real app, you'd have a UI
    // to select a user and send them a specific notification.
    // For now, we'll try to send to the currently logged-in admin user,
    // assuming they are also a "student" for testing purposes.
    if (!user) {
      toast({ title: "Error", description: "You must be logged in to send a notification.", variant: "destructive" });
      return;
    }
    
    try {
      const studentProfile = await getStudentById(user.uid);
      if (!studentProfile || !studentProfile.fcmToken) {
        toast({ title: "Recipient Error", description: "Could not find a valid notification token for the current user. Make sure you've enabled notifications on the student account.", variant: "destructive" });
        return;
      }
      
      const response = await fetch('/api/send-notification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fcmToken: studentProfile.fcmToken,
          title: "Admin Test",
          body: "This is a test notification sent from the admin dashboard."
        })
      });

      const result = await response.json();

      if (response.ok && result.success) {
        toast({ title: "Notification Sent!", description: `Successfully sent notification with ID: ${result.messageId}` });
      } else {
        throw new Error(result.error || "Failed to send notification.");
      }

    } catch (error: any) {
       toast({ title: "API Error", description: error.message, variant: "destructive" });
    }
  };


  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">Admin Dashboard</h1>
        <p className="text-muted-foreground mt-1">Manage your platform's content and users.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="font-headline">Manage Instructors</CardTitle>
              <Users className="h-6 w-6 text-muted-foreground" />
            </div>
            <CardDescription>Add, view, and edit instructor profiles.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/admin/dashboard/instructors">Go to Instructors <ArrowRight className="ml-2" /></Link>
            </Button>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="font-headline">Manage Courses</CardTitle>
              <BookCopy className="h-6 w-6 text-muted-foreground" />
            </div>
            <CardDescription>Create, edit, and manage all courses on the platform.</CardDescription>
          </CardHeader>
          <CardContent>
            {/* The course management pages are re-used from the instructor dashboard for now */}
            <Button asChild>
              <Link href="/admin/dashboard/courses">Go to Courses <ArrowRight className="ml-2" /></Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
           <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="font-headline">Developer: Test Push Notifications</CardTitle>
              <Bell className="h-6 w-6 text-muted-foreground" />
            </div>
            <CardDescription>Send a test push notification to your own account (if you are logged in as a student and have enabled notifications).</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={handleSendTestNotification}>
              Send Test Notification to Myself
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
