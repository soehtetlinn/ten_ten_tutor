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
import { Loader2, Camera } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import type { Instructor } from "@/lib/types";
import { onAuthStateChanged, type User } from "firebase/auth";
import { auth } from "@/lib/firebase";
import Link from 'next/link';
import { useRouter } from "next/navigation";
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
  const [isUploading, setIsUploading] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [subjectSearch, setSubjectSearch] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { toast } = useToast();
  const router = useRouter();
  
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

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setIsFetchingProfile(true);
      if (currentUser) {
        setUser(currentUser);
        try {
          const fetchedInstructor = await getInstructorById(currentUser.uid);
          if (fetchedInstructor) {
            setInstructor(fetchedInstructor);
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
            setAvatarPreview(fetchedInstructor.avatarUrl);
          } else {
            setInstructor(null);
          }
        } catch (error) {
          console.error("Failed to fetch instructor", error);
          toast({ title: "Error", description: "Could not load instructor profile.", variant: "destructive" });
        }
      } else {
        setUser(null);
        setInstructor(null);
        router.push('/instructor/login');
      }
      setIsFetchingProfile(false);
    });
    
    return () => unsubscribe();
  }, [form, router, toast]);

  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
      if (!user || !event.target.files || event.target.files.length === 0) return;

      const file = event.target.files[0];

      // Simple validation for file type and size (e.g., < 2MB)
      if (!file.type.startsWith('image/')) {
          toast({ title: 'Invalid File Type', description: 'Please upload an image file.', variant: 'destructive' });
          return;
      }
      if (file.size > 2 * 1024 * 1024) {
          toast({ title: 'File Too Large', description: 'Please upload an image smaller than 2MB.', variant: 'destructive' });
          return;
      }

      setIsUploading(true);
      try {
          const newAvatarUrl = await uploadInstructorAvatar(user.uid, file);
          setAvatarPreview(newAvatarUrl); // Update preview immediately
          toast({ title: 'Avatar Updated!', description: 'Your new profile picture has been saved.' });
      } catch (error) {
          console.error('Avatar upload failed', error);
          toast({ title: 'Upload Failed', description: 'Could not upload your new avatar.', variant: 'destructive' });
      } finally {
          setIsUploading(false);
      }
  };

  const onSubmit: SubmitHandler<ProfileFormValues> = async (data) => {
    if (!user) {
        toast({ title: "Not Authenticated", description: "You must be logged in to update your profile.", variant: "destructive" });
        return;
    }
    setIsSubmitting(true);
    
    try {
        const profileUpdateData = {
            ...data,
            qualifications: data.qualifications.split(",").map(q => q.trim()),
            languages: data.languages?.split(",").map(l => l.trim()) || [],
        };
        
        await updateInstructorProfile(user.uid, profileUpdateData);
        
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

                <div className="flex flex-col items-center gap-4">
                    <div className="relative">
                        <Avatar className="w-24 h-24 text-4xl">
                            <AvatarImage src={avatarPreview || instructor.avatarUrl} alt={instructor.name} />
                            <AvatarFallback>{instructor.name?.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <Button
                            type="button"
                            variant="secondary"
                            size="icon"
                            className="absolute -bottom-2 -right-2 rounded-full h-8 w-8 border-2 border-background"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={isUploading}
                        >
                            {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
                            <span className="sr-only">Upload Avatar</span>
                        </Button>
                        <Input 
                            type="file" 
                            ref={fileInputRef} 
                            className="hidden" 
                            accept="image/png, image/jpeg, image/gif"
                            onChange={handleAvatarUpload}
                        />
                    </div>
                </div>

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
                          <Input 
                            placeholder="Search for subjects..."
                            value={subjectSearch}
                            onChange={(e) => setSubjectSearch(e.target.value)}
                            className="mb-4"
                          />
                          <ScrollArea className="h-60 w-full rounded-md border p-4">
                            <div className="space-y-4">
                              {courseTagsByCategory
                                .map(category => ({
                                  ...category,
                                  tags: category.tags.filter(tag => tag.toLowerCase().includes(subjectSearch.toLowerCase()))
                                }))
                                .filter(category => category.tags.length > 0)
                                .map((category) => (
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
