// src/app/student/dashboard/profile/page.tsx
"use client";

import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Upload } from "lucide-react";
import { useState, useEffect } from "react";

const profileFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  // We'll just store the file name for mock purposes
  avatarUrl: z.string().optional(), 
});

type ProfileFormValues = z.infer<typeof profileFormSchema>;

// Mock student data
const mockStudent = {
  id: 'student_1',
  name: 'Aung Hein',
  email: 'aung.hein@example.com',
  avatarUrl: 'https://placehold.co/100x100.png',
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
    },
  });
  
  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
        // In a real app, you would upload the file and get a URL.
        // For now, we'll just pretend the data URL is the new avatarUrl.
        form.setValue("avatarUrl", reader.result as string); 
      };
      reader.readAsDataURL(file);
    }
  };


  const onSubmit: SubmitHandler<ProfileFormValues> = async (data) => {
    setIsLoading(true);
    // In a real app, you'd send this data to your backend.
    console.log("Updating student profile:", data);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Update mock data for this session
    mockStudent.name = data.name;
    mockStudent.avatarUrl = avatarPreview;
    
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
          <p className="text-muted-foreground mt-1">Update your personal information.</p>
        </div>
        <Card>
          <CardContent className="pt-6">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                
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
                                  <AvatarFallback>{mockStudent.name.charAt(0)}</AvatarFallback>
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
                
                 <div>
                    <FormLabel>Email Address</FormLabel>
                    <Input type="email" value={mockStudent.email} disabled className="mt-2 bg-muted/50" />
                    <FormDescription className="mt-2">Your email address cannot be changed.</FormDescription>
                </div>

                <Button type="submit" disabled={isLoading}>
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Save Changes
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
