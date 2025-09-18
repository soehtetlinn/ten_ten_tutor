// src/app/instructor/courses/[id]/edit/page.tsx
"use client";

import { useForm, SubmitHandler, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { getCourseById, updateCourse } from "@/lib/courseService";
import { updateCourseAsAdmin } from "@/app/admin/actions";
import { Loader2, PlusCircle, Trash2, Wand2 } from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import { useRouter, useParams, notFound, usePathname } from "next/navigation";
import { generateCourseDescription } from "@/ai/flows/generate-course-description";
import { onAuthStateChanged, type User } from "firebase/auth";
import { auth } from "@/lib/firebase";
import type { Course } from "@/lib/types";
import { courseTagsByCategory } from "@/lib/course-categories";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Checkbox } from "@/components/ui/checkbox";

const sessionPlanSchema = z.object({
  title: z.string().min(1, "Session title is required.").max(100, "Title must be 100 characters or less."),
  description: z.string().min(1, "Session description is required.").max(250, "Description must be 250 characters or less."),
});

const courseFormSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters.").max(100, "Title must be 100 characters or less."),
  subtitle: z.string().min(10, "Subtitle must be at least 10 characters.").max(150, "Subtitle must be 150 characters or less."),
  tags: z.array(z.string()).refine(value => value.some(item => item), {
    message: "You have to select at least one tag.",
  }),
  priceUSD: z.coerce.number().min(0, "Price must be a positive number."),
  priceMMK: z.coerce.number().min(0, "Price must be a positive number."),
  description: z.string().min(50, "Description must be at least 50 characters.").max(2000, "Description must be 2000 characters or less."),
  sessionPlan: z.array(sessionPlanSchema).min(1, "At least one session is required."),
  learningObjectives: z.string().optional(), // For AI generation
});

type CourseFormValues = z.infer<typeof courseFormSchema>;


export default function EditCoursePage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGeneratingDesc, setIsGeneratingDesc] = useState(false);
  const [course, setCourse] = useState<Course | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [tagSearch, setTagSearch] = useState('');
  
  const { toast } = useToast();
  const router = useRouter();
  const params = useParams();
  const pathname = usePathname();
  const courseId = params.id as string;

  const isAdmin = pathname.startsWith('/admin');
  
  const form = useForm<CourseFormValues>({
    resolver: zodResolver(courseFormSchema),
    defaultValues: {},
  });

  const fetchAndSetCourse = useCallback(async () => {
    if (!courseId) return;
    setIsLoading(true);
    try {
        const fetchedCourse = await getCourseById(courseId);
        if (fetchedCourse) {
            setCourse(fetchedCourse);
            form.reset({
            title: fetchedCourse.title,
            subtitle: fetchedCourse.subtitle,
            tags: fetchedCourse.tags,
            priceUSD: fetchedCourse.priceUSD,
            priceMMK: fetchedCourse.priceMMK,
            description: fetchedCourse.description,
            sessionPlan: fetchedCourse.sessionPlan,
            learningObjectives: "",
            });
        } else {
            notFound();
        }
    } catch (error) {
        console.error("Failed to fetch course", error);
        toast({ title: "Error", description: "Failed to load course data.", variant: "destructive" });
    } finally {
        setIsLoading(false);
    }
  }, [courseId, form, toast]);
  
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (!currentUser && !isAdmin) {
        router.push('/instructor/login');
      } else {
        fetchAndSetCourse();
      }
    });
    return () => unsubscribe();
  }, [router, isAdmin, fetchAndSetCourse]);

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "sessionPlan",
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
          <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!isAdmin && user && course && course.instructorId !== user.uid) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-semibold">Access Denied</h2>
        <p className="mt-2 text-muted-foreground">You do not have permission to edit this course.</p>
        <Button onClick={() => router.push('/instructor/dashboard/courses')} className="mt-4">
            Back to My Courses
        </Button>
      </div>
    )
  }

  const handleGenerateDescription = async () => {
    setIsGeneratingDesc(true);
    const { title, sessionPlan, learningObjectives, tags } = form.getValues();
    const courseOutline = sessionPlan.map(s => `- ${s.title}: ${s.description}`).join('\n');
    
    try {
      const result = await generateCourseDescription({
        courseTitle: title,
        courseOutline: courseOutline,
        targetAudience: "Burmese teens and working adults",
        learningObjectives: learningObjectives || `Learn about ${tags.join(', ')}`,
      });
      form.setValue("description", result.courseDescription, { shouldValidate: true });
      toast({ title: "Description Generated!", description: "The AI-generated description has been added." });
    } catch (error) {
      console.error("AI Error:", error);
      toast({ title: "Generation Failed", description: "Could not generate description.", variant: "destructive" });
    } finally {
      setIsGeneratingDesc(false);
    }
  };

  const onSubmit: SubmitHandler<CourseFormValues> = async (data) => {
    setIsSubmitting(true);
    try {
      let result;
      if (isAdmin) {
        result = await updateCourseAsAdmin(courseId, data);
      } else {
        await updateCourse(courseId, data);
        result = { success: true }; 
      }
      
      if (result.success) {
        toast({
          title: "Course Updated!",
          description: "Your changes have been saved successfully.",
        });
        const redirectPath = isAdmin ? "/admin/dashboard/courses" : "/instructor/dashboard/courses";
        router.push(redirectPath);
      } else {
        throw new Error((result as any).error || "An unknown error occurred");
      }

    } catch (error: any) {
        console.error("Failed to update course", error);
        toast({ title: "Update Failed", description: error.message || "Could not save your changes.", variant: "destructive" });
    } finally {
        setIsSubmitting(false);
    }
  };

  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>, field: any) => {
    const value = e.target.value;
    const numericValue = parseInt(value.replace(/,/g, ''), 10);
    if (!isNaN(numericValue)) {
      field.onChange(numericValue);
    } else {
      field.onChange(0);
    }
  };

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat('en-US').format(value);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto py-8 px-4">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold font-headline">Edit Course</h1>
        <p className="text-muted-foreground mt-1">Make changes to your course offering.</p>
      </div>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <Card>
                <CardHeader><CardTitle>Basic Information</CardTitle></CardHeader>
                <CardContent className="space-y-6">
                    <FormField control={form.control} name="title" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Course Title</FormLabel>
                            <FormControl><Input placeholder="e.g., SAT Math Masterclass" {...field} maxLength={100} /></FormControl>
                            <FormMessage />
                        </FormItem>
                    )} />
                    <FormField control={form.control} name="subtitle" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Course Subtitle</FormLabel>
                            <FormControl><Input placeholder="A short, catchy summary of your course" {...field} maxLength={150} /></FormControl>
                            <FormMessage />
                        </FormItem>
                    )} />
                    
                    <FormField
                      control={form.control}
                      name="tags"
                      render={() => (
                        <FormItem>
                          <div className="mb-4">
                            <FormLabel>Tags</FormLabel>
                            <FormDescription>
                              Select one or more tags that best describe your course.
                            </FormDescription>
                          </div>
                           <Input 
                            placeholder="Search for tags..."
                            value={tagSearch}
                            onChange={(e) => setTagSearch(e.target.value)}
                            className="mb-4"
                          />
                           <ScrollArea className="h-48 w-full rounded-md border p-4">
                            <div className="space-y-4">
                              {courseTagsByCategory
                                .map(category => ({
                                  ...category,
                                  tags: category.tags.filter(tag => tag.toLowerCase().includes(tagSearch.toLowerCase()))
                                }))
                                .filter(category => category.tags.length > 0)
                                .map((category) => (
                                <div key={category.category}>
                                  <h4 className="font-semibold text-sm text-muted-foreground mb-2">{category.category}</h4>
                                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                      {category.tags.map((item) => (
                                      <FormField
                                          key={item}
                                          control={form.control}
                                          name="tags"
                                          render={({ field }) => {
                                          return (
                                              <FormItem
                                              key={item}
                                              className="flex flex-row items-start space-x-3 space-y-0"
                                              >
                                              <FormControl>
                                                  <Checkbox
                                                  checked={field.value?.includes(item)}
                                                  onCheckedChange={(checked) => {
                                                      return checked
                                                      ? field.onChange([...(field.value || []), item])
                                                      : field.onChange(
                                                          field.value?.filter(
                                                              (value) => value !== item
                                                          )
                                                          )
                                                  }}
                                                  />
                                              </FormControl>
                                              <FormLabel className="font-normal">
                                                  {item}
                                              </FormLabel>
                                              </FormItem>
                                          )
                                          }}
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

                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                         <FormField control={form.control} name="priceUSD" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Price (USD)</FormLabel>
                                <FormControl>
                                  <Input 
                                      type="text" 
                                      placeholder="100" 
                                      {...field}
                                      value={formatNumber(field.value || 0)}
                                      onChange={(e) => handleNumberChange(e, field)}
                                  />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />
                         <FormField control={form.control} name="priceMMK" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Price (MMK)</FormLabel>
                                <FormControl>
                                  <Input 
                                      type="text" 
                                      placeholder="300000" 
                                      {...field}
                                      value={formatNumber(field.value || 0)}
                                      onChange={(e) => handleNumberChange(e, field)}
                                  />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />
                    </div>
                </CardContent>
            </Card>
            
            <Card>
                <CardHeader>
                    <CardTitle>Course Plan</CardTitle>
                    <CardDescription>Outline the structure of your course, session by session.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {fields.map((field, index) => (
                        <div key={field.id} className="p-4 border rounded-lg space-y-4 relative">
                             <FormField control={form.control} name={`sessionPlan.${index}.title`} render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Session {index+1} Title</FormLabel>
                                    <FormControl><Input placeholder="e.g., Heart of Algebra" {...field} maxLength={100} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                             <FormField control={form.control} name={`sessionPlan.${index}.description`} render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Session {index+1} Description</FormLabel>
                                    <FormControl><Textarea placeholder="What will be covered in this session?" {...field} maxLength={250} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                            {fields.length > 1 && (
                                <Button type="button" variant="ghost" size="icon" className="absolute top-2 right-2" onClick={() => remove(index)}>
                                    <Trash2 className="h-4 w-4" />
                                    <span className="sr-only">Remove Session</span>
                                </Button>
                            )}
                        </div>
                    ))}
                    <Button type="button" variant="outline" onClick={() => append({ title: "", description: "" })}>
                        <PlusCircle className="mr-2 h-4 w-4" /> Add Session
                    </Button>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Course Details</CardTitle>
                    <CardDescription>Provide a compelling description for your course.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <FormField control={form.control} name="learningObjectives" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Learning Objectives (Optional)</FormLabel>
                            <FormControl><Textarea placeholder="List what students will be able to do after the course. This helps the AI write a better description." {...field} /></FormControl>
                            <FormDescription>Used for AI generation. Not displayed on the course page.</FormDescription>
                            <FormMessage />
                        </FormItem>
                    )} />
                    
                    <FormField control={form.control} name="description" render={({ field }) => (
                        <FormItem>
                            <FormLabel className="flex items-center justify-between">
                                <span>Course Description</span>
                                <Button type="button" variant="outline" size="sm" onClick={handleGenerateDescription} disabled={isGeneratingDesc}>
                                    {isGeneratingDesc ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wand2 className="mr-2 h-4 w-4" />}
                                    Generate with AI
                                </Button>
                            </FormLabel>
                            <FormControl><Textarea placeholder="Describe your course in detail..." className="min-h-40" {...field} maxLength={2000} /></FormControl>
                            <FormMessage />
                        </FormItem>
                    )} />
                </CardContent>
            </Card>
            
            <div className="flex justify-end">
              <Button type="submit" disabled={isSubmitting} size="lg">
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Update Course
              </Button>
            </div>
        </form>
      </Form>
    </div>
  );
}
