// src/app/admin/dashboard/instructors/[id]/edit/page.tsx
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
import { useState, useEffect } from "react";
import { useRouter, useParams, notFound } from "next/navigation";
import type { Instructor } from "@/lib/types";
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
});

type ProfileFormValues = z.infer<typeof profileFormSchema>;

export default function AdminEditInstructorPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFetchingProfile, setIsFetchingProfile] = useState(true);
  const [instructor, setInstructor] = useState<Instructor | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const { toast } = useToast();
  const router = useRouter();
  const params = useParams();
  const instructorId = params.id as string;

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
    },
  });

  useEffect(() => {
    async function fetchProfile() {
      if (!instructorId) {
        notFound();
        return;
      }
      setIsFetchingProfile(true);
      try {
        const fetchedInstructor = await getInstructorById(instructorId);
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
          });
        } else {
          setInstructor(null);
          notFound();
        }
      } catch (error) {
        console.error("Failed to fetch instructor", error);
        toast({ title: "Error", description: "Could not load instructor profile.", variant: "destructive" });
      } finally {
        setIsFetchingProfile(false);
      }
    }
    fetchProfile();
  }, [instructorId, form, toast]);


  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const onSubmit: SubmitHandler<ProfileFormValues> = async (data) => {
    setIsSubmitting(true);
    
    try {
        const textData = {
            ...data,
            qualifications: data.qualifications.split(",").map(q => q.trim()),
            languages: data.languages?.split(",").map(l => l.trim()) || [],
        };

        // Save text data
        await updateInstructorProfile(instructorId, textData);

        // Handle avatar upload
        if (avatarFile) {
            const avatarUrl = await uploadInstructorAvatar(instructorId, avatarFile);
            await updateInstructorProfile(instructorId, { avatarUrl });
            toast({
              title: "Profile Updated!",
              description: `Changes to ${data.name}'s profile have been saved.`,
            });
            // Force a reload to ensure the new avatar is displayed everywhere.
            router.refresh(); 
        } else {
            toast({
              title: "Profile Updated!",
              description: `Changes to ${data.name}'s profile have been saved.`,
            });
        }
        
        setAvatarFile(null);
        // No need to manually push, refresh will handle showing the latest data.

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

  if (!instructor) {
     return (
        <div className="text-center py-20">
            <h2 className="text-2xl font-semibold">Profile Not Found</h2>
            <p className="mt-2 text-muted-foreground">Could not find a profile with this ID.</p>
        </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl mx-auto py-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">Edit Instructor Profile (Admin)</h1>
        <p className="text-muted-foreground mt-1">You are editing the profile for <span className="font-semibold text-foreground">{instructor.name}</span>.</p>
      </div>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <Card>
                <CardHeader>
                    <CardTitle>Core Information</CardTitle>
                    <CardDescription>The essentials that will appear at the top of the instructor's profile.</CardDescription>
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
                        <FormControl><Input placeholder="Instructor's full name" {...field} /></FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="bio"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>About Section</FormLabel>
                        <FormControl><Textarea placeholder="A bit about the instructor, their teaching style, and their experience." className="min-h-32" {...field} /></FormControl>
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
                            <FormDescription>Select all subjects this instructor is qualified to teach.</FormDescription>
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
                    <CardDescription>Help students understand the instructor's unique approach.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <FormField
                        control={form.control}
                        name="teachingStyle"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Teaching Style</FormLabel>
                            <FormControl><Textarea placeholder="Describe the teaching philosophy. Are you structured, flexible, conversational, exam-focused, etc.?" className="min-h-24" {...field} /></FormControl>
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
                             <FormDescription>A short video is a great way for students to meet an instructor. (YouTube, Vimeo, etc.)</FormDescription>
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
                             <FormDescription>Share something interesting about the instructor!</FormDescription>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                </CardContent>
            </Card>
            
            <div className="flex justify-between items-center">
                 <Button type="button" variant="ghost" asChild>
                    <Link href="/admin/dashboard/instructors">Cancel</Link>
                </Button>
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
