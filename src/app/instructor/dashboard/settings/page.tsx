// src/app/instructor/dashboard/settings/page.tsx
"use client";

import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { getInstructorById, updateInstructorProfile, uploadInstructorAvatar } from "@/lib/instructorService";
import { Loader2 } from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import type { Instructor } from "@/lib/types";
import { onAuthStateChanged, type User } from "firebase/auth";
import { auth } from "@/lib/firebase";
import Link from 'next/link';
import { ScrollArea } from "@/components/ui/scroll-area";
import { courseTagsByCategory } from "@/lib/course-categories";
import { Checkbox } from "@/components/ui/checkbox";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const profileFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  bio: z.string().min(20, "Bio must be at least 20 characters."),
  subjects: z.array(z.string()).refine(value => value.some(item => item), {
    message: "You have to select at least one subject.",
  }),
  qualifications: z.string().min(5, "Enter at least one qualification."),
  teachingStyle: z.string().optional(),
  languages: z.string().optional(),
  introVideoUrl: z.string().url("Please enter a valid URL.").optional().or(z.literal('')),
  funFact: z.string().optional(),
  googleCalendarUrl: z.string().url("Please enter a valid URL.").optional().or(z.literal('')),
});

type ProfileFormValues = z.infer<typeof profileFormSchema>;

export default function SettingsPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFetchingProfile, setIsFetchingProfile] = useState(true);
  const [instructor, setInstructor] = useState<Instructor | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const { toast } = useToast();
  
  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      name: "",
      bio: "",
      subjects: [],
      qualifications: "",
      teachingStyle: "",
      languages: "",
      introVideoUrl: "",
      funFact: "",
      googleCalendarUrl: "",
    },
  });

  const fetchProfile = useCallback(async (user: User) => {
    try {
      const fetchedInstructor = await getInstructorById(user.uid);
      if (fetchedInstructor) {
        setInstructor(fetchedInstructor);
        setAvatarPreview(fetchedInstructor.avatarUrl);
        form.reset({
          name: fetchedInstructor.name,
          bio: fetchedInstructor.bio,
          subjects: fetchedInstructor.subjects || [],
          qualifications: fetchedInstructor.qualifications.join(", "),
          teachingStyle: fetchedInstructor.teachingStyle || "",
          languages: fetchedInstructor.languages?.join(", ") || "",
          introVideoUrl: fetchedInstructor.introVideoUrl || "",
          funFact: fetchedInstructor.funFact || "",
          googleCalendarUrl: fetchedInstructor.googleCalendarUrl || "",
        });
      } else {
        setInstructor(null);
      }
    } catch (error) {
      console.error("Failed to fetch instructor", error);
      toast({ title: "Error", description: "Could not load instructor profile.", variant: "destructive" });
    }
  }, [form, toast]);


  useEffect(() => {
    const processUser = async (currentUser: User | null) => {
      setIsFetchingProfile(true);
      if (currentUser) {
        setUser(currentUser);
        await fetchProfile(currentUser);
      } else {
        setUser(null);
        setInstructor(null);
      }
      setIsFetchingProfile(false);
    };

    const unsubscribe = onAuthStateChanged(auth, processUser);
    
    return () => unsubscribe();
  }, [fetchProfile]);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const onSubmit: SubmitHandler<ProfileFormValues> = async (data) => {
    if (!user) {
        toast({ title: "Not Authenticated", description: "You must be logged in to update your profile.", variant: "destructive" });
        return;
    }
    setIsSubmitting(true);
    
    try {
        const updatedData = {
            ...data,
            avatarUrl: instructor?.avatarUrl, // Keep existing avatar url for now
            qualifications: data.qualifications.split(",").map(q => q.trim()),
            languages: data.languages?.split(",").map(l => l.trim()) || [],
        };

        // Update the profile with text data first
        await updateInstructorProfile(user.uid, updatedData);

        // Then, if there's a new avatar, upload it in the background
        if (avatarFile) {
            uploadInstructorAvatar(user.uid, avatarFile).then(newAvatarUrl => {
                // Once uploaded, update the profile again with the new URL
                updateInstructorProfile(user.uid, { avatarUrl: newAvatarUrl });
                // We can also update the local state for immediate feedback if needed
                 setInstructor(prev => prev ? { ...prev, avatarUrl: newAvatarUrl } : null);
            }).catch(error => {
                console.error("Avatar upload failed:", error);
                toast({ title: "Avatar Upload Failed", description: "Your profile was saved, but the new picture could not be uploaded.", variant: "destructive" });
            });
        }
        
        // Optimistically update the local state with text changes
        setInstructor(prev => prev ? { ...prev, ...updatedData, avatarUrl: avatarPreview || prev.avatarUrl } : null);

        toast({
          title: "Profile Updated!",
          description: "Your changes have been saved successfully.",
        });
    } catch (error) {
        console.error("Failed to update profile", error);
        toast({ title: "Update Failed", description: "Could not save your changes.", variant: "destructive" });
    } finally {
        setIsSubmitting(false);
    }
  };

  if (isFetchingProfile) {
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
        <p className="mt-2 text-muted-foreground">You need to be logged in to view your profile.</p>
        <Button asChild className="mt-4">
            <Link href="/instructor/login">Go to Login</Link>
        </Button>
      </div>
    );
  }
  
  if (!instructor) {
     return (
        <div className="text-center py-20">
            <h2 className="text-2xl font-semibold">Profile Not Found</h2>
            <p className="mt-2 text-muted-foreground">We couldn't find your instructor profile. This may be because it's still being created. Please refresh in a moment.</p>
        </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl mx-auto py-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">Profile & Settings</h1>
        <p className="text-muted-foreground mt-1">This information will be displayed on your public instructor page.</p>
      </div>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <Card>
                <CardHeader>
                    <CardTitle>Core Information</CardTitle>
                    <CardDescription>The essentials that will appear at the top of your profile.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                 <FormItem>
                  <FormLabel>Profile Picture</FormLabel>
                  <div className="flex items-center gap-4">
                    <Avatar className="h-20 w-20">
                      <AvatarImage src={avatarPreview || ''} data-ai-hint="person" />
                      <AvatarFallback>{instructor?.name.substring(0, 2)}</AvatarFallback>
                    </Avatar>
                    <FormControl>
                      <Input type="file" accept="image/jpeg, image/png" onChange={handleAvatarChange} className="max-w-xs" />
                    </FormControl>
                  </div>
                   <FormDescription>Recommended: JPG or PNG, square aspect ratio.</FormDescription>
                </FormItem>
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
                <FormField
                    control={form.control}
                    name="bio"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>About Me</FormLabel>
                        <FormControl><Textarea placeholder="Tell students a little about yourself, your teaching style, and your experience." className="min-h-32" {...field} /></FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="subjects"
                    render={() => (
                        <FormItem>
                          <div className="mb-4">
                            <FormLabel>Subjects Taught</FormLabel>
                            <FormDescription>Select all subjects you are qualified to teach.</FormDescription>
                          </div>
                          <ScrollArea className="h-60 w-full rounded-md border p-4">
                            <div className="space-y-4">
                              {courseTagsByCategory.map((category) => (
                                <div key={category.category}>
                                  <h4 className="font-semibold text-sm text-muted-foreground mb-2">{category.category}</h4>
                                  <div className="grid grid-cols-2 gap-4">
                                      {category.tags.map((item) => (
                                      <FormField
                                          key={item}
                                          control={form.control}
                                          name="subjects"
                                          render={({ field }) => (
                                              <FormItem key={item} className="flex flex-row items-start space-x-3 space-y-0">
                                                  <FormControl>
                                                      <Checkbox
                                                          checked={field.value?.includes(item)}
                                                          onCheckedChange={(checked) => {
                                                              return checked
                                                                  ? field.onChange([...(field.value || []), item])
                                                                  : field.onChange(field.value?.filter((value) => value !== item))
                                                          }}
                                                      />
                                                  </FormControl>
                                                  <FormLabel className="font-normal">{item}</FormLabel>
                                              </FormItem>
                                          )}
                                      />
                                      ))}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </ScrollArea>
                          <FormMessage />
                        </FormItem>
                    )}
                    />
                <FormField
                    control={form.control}
                    name="qualifications"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Qualifications</FormLabel>
                        <FormControl><Input placeholder="e.g., PhD in Physics, 10+ years of tutoring experience" {...field} /></FormControl>
                        <FormDescription>Separate qualifications with a comma.</FormDescription>
                        <FormMessage />
                    </FormItem>
                    )}
                />
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Teaching Details</CardTitle>
                    <CardDescription>Help students understand your unique approach and personality.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <FormField
                        control={form.control}
                        name="teachingStyle"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>My Teaching Style</FormLabel>
                            <FormControl><Textarea placeholder="Describe your teaching philosophy. Are you structured, flexible, conversational, exam-focused, etc.?" className="min-h-24" {...field} /></FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                     <FormField
                        control={form.control}
                        name="languages"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Languages Spoken</FormLabel>
                            <FormControl><Input placeholder="e.g., Burmese, English, Chinese" {...field} /></FormControl>
                            <FormDescription>Separate languages with a comma.</FormDescription>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="introVideoUrl"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Intro Video URL</FormLabel>
                            <FormControl><Input placeholder="https://youtube.com/watch?v=..." {...field} /></FormControl>
                             <FormDescription>A short video is a great way for students to meet you. (YouTube, Vimeo, etc.)</FormDescription>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                     <FormField
                        control={form.control}
                        name="googleCalendarUrl"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Public Google Calendar URL</FormLabel>
                            <FormControl><Input placeholder="Paste the public URL to your Google Calendar" {...field} /></FormControl>
                             <FormDescription>Share a read-only view of your availability. Make sure the calendar is set to "public".</FormDescription>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="funFact"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Fun Fact</FormLabel>
                            <FormControl><Input placeholder="e.g., I'm a certified barista." {...field} /></FormControl>
                             <FormDescription>Share something interesting about yourself!</FormDescription>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                </CardContent>
            </Card>
            
            <div className="flex justify-end">
                <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save Changes
                </Button>
            </div>
        </form>
      </Form>
    </div>
  );
}
