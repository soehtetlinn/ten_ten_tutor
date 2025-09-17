// src/app/admin/dashboard/courses/new/page.tsx
"use client";

import { useForm, SubmitHandler, useFieldArray, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { createCourse } from "@/lib/courseService";
import { getAllInstructors } from "@/lib/instructorService";
import { Loader2, PlusCircle, Trash2, Wand2 } from "lucide-react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { generateCourseDescription } from "@/ai/flows/generate-course-description";
import type { Instructor } from "@/lib/types";
import { Checkbox } from "@/components/ui/checkbox";
import { courseTagsByCategory } from "@/lib/course-categories";
import { ScrollArea } from "@/components/ui/scroll-area";

const sessionPlanSchema = z.object({
  title: z.string().min(1, "Session title is required.").max(100, "Title must be 100 characters or less."),
  description: z.string().min(1, "Session description is required.").max(250, "Description must be 250 characters or less."),
});

const courseFormSchema = z.object({
  instructorId: z.string().min(1, "Please select an instructor."),
  title: z.string().min(5, "Title must be at least 5 characters.").max(100, "Title must be 100 characters or less."),
  subtitle: z.string().min(10, "Subtitle must be at least 10 characters.").max(150, "Subtitle must be 150 characters or less."),
  tags: z.array(z.string()).refine(value => value.some(item => item), {
    message: "You have to select at least one tag.",
  }),
  format: z.enum(['Private Class', 'Tutoring Bundle', 'Group Course']),
  priceUSD: z.coerce.number().min(0, "Price must be a positive number."),
  priceMMK: z.coerce.number().min(0, "Price must be a positive number."),
  description: z.string().min(50, "Description must be at least 50 characters.").max(2000, "Description must be 2000 characters or less."),
  sessionPlan: z.array(sessionPlanSchema).min(1, "At least one session is required."),
  learningObjectives: z.string().optional(), // For AI generation
  schedule: z.object({
    days: z.array(z.string()).refine((value) => value.some((item) => item), {
        message: "You have to select at least one day.",
    }),
    time: z.string().min(1, "Please enter a time."),
    timeZone: z.string().min(1, "Please enter a time zone."),
  }).optional(),
}).refine(data => {
    if (data.format === 'Group Course') {
        return !!data.schedule && data.schedule.days.length > 0 && !!data.schedule.time && !!data.schedule.timeZone;
    }
    return true;
}, {
    message: "Schedule is required for Group Courses.",
    path: ["schedule"],
});

type CourseFormValues = z.infer<typeof courseFormSchema>;


const daysOfWeek = [ "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];


export default function AdminSubmitCoursePage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGeneratingDesc, setIsGeneratingDesc] = useState(false);
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [tagSearch, setTagSearch] = useState('');
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    async function fetchInstructors() {
        const fetchedInstructors = await getAllInstructors();
        setInstructors(fetchedInstructors);
    }
    fetchInstructors();
  }, []);

  const form = useForm<CourseFormValues>({
    resolver: zodResolver(courseFormSchema),
    defaultValues: {
      instructorId: "",
      title: "",
      subtitle: "",
      tags: [],
      priceUSD: 0,
      priceMMK: 0,
      description: "",
      sessionPlan: [{ title: "", description: "" }],
      schedule: {
          days: [],
          time: "",
          timeZone: "MMT",
      }
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "sessionPlan",
  });
  
  const courseFormat = form.watch('format');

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
    const selectedInstructor = instructors.find(i => i.id === data.instructorId);

    if (!selectedInstructor) {
        toast({ title: "Error", description: "Selected instructor not found. Cannot create course.", variant: "destructive" });
        setIsSubmitting(false);
        return;
    }

    try {
        await createCourse(data, selectedInstructor);
        
        toast({
          title: "Course Published!",
          description: "The new course is now live and visible to students.",
        });
        router.push("/admin/dashboard/courses");
    } catch (error) {
        console.error("Failed to create course", error);
        toast({ title: "Submission Failed", description: "Could not publish the course.", variant: "destructive" });
    } finally {
        setIsSubmitting(false);
    }
  };

  if (instructors.length === 0) {
    return (
        <div className="flex justify-center items-center h-screen">
            <Loader2 className="h-8 w-8 animate-spin" />
            <span className="ml-4">Loading instructors...</span>
        </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto py-8">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold font-headline">Add New Course (Admin)</h1>
        <p className="text-muted-foreground mt-1">Fill out the details below to create a new course offering for an instructor.</p>
      </div>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <Card>
                <CardHeader><CardTitle>Basic Information</CardTitle></CardHeader>
                <CardContent className="space-y-6">
                    <FormField control={form.control} name="instructorId" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Assign Instructor</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl><SelectTrigger><SelectValue placeholder="Select an instructor for this course" /></SelectTrigger></FormControl>
                                <SelectContent>
                                    {instructors.map(instructor => (
                                        <SelectItem key={instructor.id} value={instructor.id}>{instructor.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )} />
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

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <FormField control={form.control} name="format" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Format</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl><SelectTrigger><SelectValue placeholder="Select a format" /></SelectTrigger></FormControl>
                                    <SelectContent>
                                        <SelectItem value="Private Class">Private Class</SelectItem>
                                        <SelectItem value="Tutoring Bundle">Tutoring Bundle</SelectItem>
                                        <SelectItem value="Group Course">Group Course</SelectItem>
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )} />
                         <FormField control={form.control} name="priceUSD" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Price (USD)</FormLabel>
                                <FormControl><Input type="number" placeholder="100" {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />
                         <FormField control={form.control} name="priceMMK" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Price (MMK)</FormLabel>
                                <FormControl><Input type="number" placeholder="300000" {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />
                    </div>

                    {courseFormat === 'Group Course' && (
                        <Card className="p-4 pt-2 bg-secondary/50">
                            <CardHeader className="p-2">
                                <CardTitle className="text-lg">Group Course Schedule</CardTitle>
                                <CardDescription>Set the fixed schedule for this live group class.</CardDescription>
                            </CardHeader>
                            <CardContent className="p-2 space-y-4">
                                <FormField
                                    control={form.control}
                                    name="schedule.days"
                                    render={() => (
                                        <FormItem>
                                             <FormLabel>Days of the Week</FormLabel>
                                             <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                                                {daysOfWeek.map((day) => (
                                                    <FormField
                                                        key={day}
                                                        control={form.control}
                                                        name="schedule.days"
                                                        render={({ field }) => (
                                                            <FormItem key={day} className="flex flex-row items-start space-x-3 space-y-0">
                                                                <FormControl>
                                                                    <Checkbox
                                                                        checked={field.value?.includes(day)}
                                                                        onCheckedChange={(checked) => {
                                                                            return checked
                                                                                ? field.onChange([...(field.value || []), day])
                                                                                : field.onChange(field.value?.filter((value) => value !== day))
                                                                        }}
                                                                    />
                                                                </FormControl>
                                                                <FormLabel className="font-normal">{day}</FormLabel>
                                                            </FormItem>
                                                        )}
                                                    />
                                                ))}
                                             </div>
                                             <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <div className="grid grid-cols-2 gap-4">
                                    <FormField control={form.control} name="schedule.time" render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Time</FormLabel>
                                            <FormControl><Input placeholder="e.g., 8:00 PM - 9:00 PM" {...field} /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )} />
                                    <FormField control={form.control} name="schedule.timeZone" render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Time Zone</FormLabel>
                                            <FormControl><Input placeholder="e.g., MMT" {...field} /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )} />
                                </div>
                            </CardContent>
                        </Card>
                    )}
                </CardContent>
            </Card>
            
            <Card>
                <CardHeader>
                    <CardTitle>Session Plan</CardTitle>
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
              <Button type="submit" disabled={isSubmitting || instructors.length === 0} size="lg">
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Publish Course
              </Button>
            </div>
        </form>
      </Form>
    </div>
  );
}
