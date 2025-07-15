// src/app/student/dashboard/profile/page.tsx
"use client";

import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Upload } from "lucide-react";
import { useState } from "react";
import type { Student } from '@/lib/types';

const timezones = [
    { value: 'Etc/GMT+12', label: '(GMT-12:00) International Date Line West' },
    { value: 'Pacific/Honolulu', label: '(GMT-10:00) Hawaii' },
    { value: 'America/Los_Angeles', label: '(GMT-08:00) Pacific Time (US & Canada)' },
    { value: 'America/Denver', label: '(GMT-07:00) Mountain Time (US & Canada)' },
    { value: 'America/Chicago', label: '(GMT-06:00) Central Time (US & Canada)' },
    { value: 'America/New_York', label: '(GMT-05:00) Eastern Time (US & Canada)' },
    { value: 'Europe/London', label: '(GMT+00:00) London, Dublin' },
    { value: 'Europe/Paris', label: '(GMT+01:00) Paris, Berlin, Rome' },
    { value: 'Asia/Yangon', label: '(GMT+06:30) Yangon' },
    { value: 'Asia/Singapore', label: '(GMT+08:00) Singapore, Hong Kong' },
    { value: 'Asia/Tokyo', label: '(GMT+09:00) Tokyo, Seoul' },
    { value: 'Australia/Sydney', label: '(GMT+10:00) Sydney' },
];

const profileFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  avatarUrl: z.string().optional(),
  learningGoals: z.string().optional(),
  timezone: z.string().optional(),
});

type ProfileFormValues = z.infer<typeof profileFormSchema>;

// Mock student data
const mockStudent: Student = {
  id: 'student_1',
  name: 'Aung Hein',
  email: 'aung.hein@example.com',
  avatarUrl: 'https://placehold.co/100x100.png',
  learningGoals: 'I want to improve my SAT Math score by at least 100 points, focusing on advanced algebra and geometry problems. I also want to get more confident with time management during the test.',
  timezone: 'Asia/Yangon',
};

export default function ProfilePage() {
  const [isLoading, setIsLoading] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState(mockStudent.avatarUrl);
  const { toast } = useToast();
  
  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      name: mockStudent.name,
      avatarUrl: mockStudent.avatarUrl,
      learningGoals: mockStudent.learningGoals || "",
      timezone: mockStudent.timezone || "",
    },
  });
  
  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
        form.setValue("avatarUrl", reader.result as string); 
      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit: SubmitHandler<ProfileFormValues> = async (data) => {
    setIsLoading(true);
    console.log("Updating student profile:", data);
    
    await new Promise(resolve => setTimeout(resolve, 1000));

    mockStudent.name = data.name;
    mockStudent.avatarUrl = avatarPreview;
    mockStudent.learningGoals = data.learningGoals;
    mockStudent.timezone = data.timezone;
    
    setIsLoading(false);
    toast({
      title: "Profile Updated!",
      description: "Your changes have been saved successfully.",
    });
  };

  return (
    <div className="flex justify-center w-full">
      <div className="space-y-6 w-full max-w-2xl">
        <div>
          <h1 className="text-3xl font-bold font-headline">My Profile</h1>
          <p className="text-muted-foreground mt-1">Update your personal information and preferences.</p>
        </div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <Card>
              <CardHeader>
                <CardTitle>Personal Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <FormField
                  control={form.control}
                  name="avatarUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Profile Picture</FormLabel>
                      <FormControl>
                          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                              <Avatar className="h-20 w-20">
                                  <AvatarImage src={avatarPreview} data-ai-hint="person" />
                                  <AvatarFallback>{mockStudent.name?.charAt(0)}</AvatarFallback>
                              </Avatar>
                               <Button asChild variant="outline">
                                  <label htmlFor="avatar-upload" className="cursor-pointer">
                                      <Upload className="mr-2 h-4 w-4" />
                                      Upload New Picture
                                  </label>
                              </Button>
                              <Input id="avatar-upload" type="file" className="hidden" accept="image/*" onChange={handleAvatarChange} />
                          </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl><Input placeholder="Your full name" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Account Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                 <div>
                    <FormLabel>Email Address</FormLabel>
                    <Input type="email" value={mockStudent.email} disabled className="mt-2 bg-muted/50" />
                    <FormDescription className="mt-2">Your email address cannot be changed.</FormDescription>
                </div>
                
                 <FormField
                    control={form.control}
                    name="learningGoals"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Learning Goals</FormLabel>
                        <FormControl><Textarea placeholder="What do you want to achieve? e.g., 'Score 7.5 in IELTS' or 'Master calculus for my university course'." className="min-h-24" {...field} /></FormControl>
                         <FormDescription>This helps your instructors tailor their teaching to your needs.</FormDescription>
                        <FormMessage />
                        </FormItem>
                    )}
                />

                <FormField
                    control={form.control}
                    name="timezone"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Timezone</FormLabel>
                         <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl><SelectTrigger><SelectValue placeholder="Select your timezone" /></SelectTrigger></FormControl>
                            <SelectContent>
                                {timezones.map(tz => <SelectItem key={tz.value} value={tz.value}>{tz.label}</SelectItem>)}
                            </SelectContent>
                        </Select>
                        <FormDescription>This ensures all class times are displayed correctly for you.</FormDescription>
                        <FormMessage />
                    </FormItem>
                    )}
                />

              </CardContent>
            </Card>

            <div className="flex justify-end">
                <Button type="submit" disabled={isLoading} size="lg">
                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Save All Changes
                </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
