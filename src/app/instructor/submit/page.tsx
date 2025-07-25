// src/app/instructor/submit/page.tsx
"use client";

import { useForm, SubmitHandler, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { useToast } from "@/hooks/use-toast";
import { createCourse } from "@/lib/courseService";
import { getInstructorById } from "@/lib/instructorService";
import { Loader2, PlusCircle, Trash2, CalendarIcon } from "lucide-react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged, type User } from "firebase/auth";
import { auth } from "@/lib/firebase";
import type { Instructor } from "@/lib/types";
import Link from "next/link";
import { Checkbox } from "@/components/ui/checkbox";
import { format } from "date-fns";


const sessionPlanSchema = z.object({
  title: z.string().min(1, "Session title is required."),
  description: z.string().min(1, "Session description is required."),
});

const courseFormSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters."),
  subtitle: z.string().min(10, "Subtitle must be at least 10 characters."),
  category: z.string().min(1, "Category is required."),
  department: z.string().min(1, "Department is required."),
  subjectLvl: z.string().min(1, "Subject/Level is required."),
  priceUSD: z.coerce.number().min(0, "Price must be a positive number."),
  priceMMK: z.coerce.number().min(0, "Price must be a positive number."),
  description: z.string().min(50, "Description must be at least 50 characters."),
  tags: z.string().min(3, "Please add at least one tag."),
  sessionPlan: z.array(sessionPlanSchema).min(1, "At least one session is required."),
  schedule: z.object({
    days: z.array(z.string()).refine((value) => value.some((item) => item), {
        message: "You have to select at least one day.",
    }),
    startTime: z.string().min(1, "Please select a start time."),
    endTime: z.string().min(1, "Please select an end time."),
    timeZone: z.string().min(1, "Please select a time zone."),
    startDate: z.date({ required_error: "A start date is required."}),
    endDate: z.date({ required_error: "An end date is required."}),
  }),
}).refine((data) => data.schedule.endDate >= data.schedule.startDate, {
    message: "End date cannot be before start date.",
    path: ["schedule.endDate"],
});

type CourseFormValues = z.infer<typeof courseFormSchema>;

const categories = {
    'Academic': {
        departments: ['History', 'Social Science', 'Physical Science'],
        subjectLvlLabel: 'Subject',
        subjectLvlOptions: ['World History', 'US History', 'Psychology', 'Sociology', 'Physics', 'Chemistry', 'Biology']
    },
    'Test Prep': {
        departments: ['SAT', 'GED', 'IGCSE', 'IELTS'],
        subjectLvlLabel: 'Subject',
        subjectLvlOptions: ['Math', 'Reading & Writing', 'Science Section', 'Speaking', 'Listening']
    },
    'Career': {
        departments: ['Coding', 'Content Writing', 'Graphic Designing'],
        subjectLvlLabel: 'Level',
        subjectLvlOptions: ['Beginner', 'Intermediate', 'Advanced']
    },
    'Self-Development': {
        departments: ['Mindfulness', 'Public Relations', 'Social Skills'],
        subjectLvlLabel: 'Subject',
        subjectLvlOptions: ['Meditation Basics', 'Crisis Communication', 'Networking Skills']
    },
    'Language': {
        departments: ['English', 'Chinese', 'Japanese'],
        subjectLvlLabel: 'Level',
        subjectLvlOptions: ['Beginner', 'Intermediate', 'Advanced']
    }
};

const daysOfWeek = [ "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const timeOptions = Array.from({ length: 48 }, (_, i) => {
    const totalMinutes = i * 30;
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    const period = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 === 0 ? 12 : hours % 12;
    const formattedMinutes = minutes.toString().padStart(2, '0');
    return `${displayHours}:${formattedMinutes} ${period}`;
});

const timezones = [
    { value: 'Etc/GMT+12', label: '(GMT-12:00) International Date Line West' },
    { value: 'Pacific/Honolulu', label: '(GMT-10:00) Hawaii' },
    { value: 'America/Anchorage', label: '(GMT-09:00) Alaska' },
    { value: 'America/Los_Angeles', label: '(GMT-08:00) Pacific Time (US & Canada)' },
    { value: 'America/Denver', label: '(GMT-07:00) Mountain Time (US & Canada)' },
    { value: 'America/Chicago', label: '(GMT-06:00) Central Time (US & Canada)' },
    { value: 'America/New_York', label: '(GMT-05:00) Eastern Time (US & Canada)' },
    { value: 'America/Buenos_Aires', label: '(GMT-03:00) Buenos Aires' },
    { value: 'Europe/London', label: '(GMT+00:00) London, Dublin' },
    { value: 'Europe/Paris', label: '(GMT+01:00) Paris, Berlin, Rome' },
    { value: 'Asia/Kolkata', label: '(GMT+05:30) Mumbai, New Delhi' },
    { value: 'Asia/Yangon', label: '(GMT+06:30) Yangon' },
    { value: 'Asia/Bangkok', label: '(GMT+07:00) Bangkok, Jakarta' },
    { value: 'Asia/Singapore', label: '(GMT+08:00) Singapore, Hong Kong' },
    { value: 'Asia/Tokyo', label: '(GMT+09:00) Tokyo, Seoul' },
    { value: 'Australia/Sydney', label: '(GMT+10:00) Sydney' },
    { value: 'Pacific/Auckland', label: '(GMT+12:00) Auckland, Fiji' },
];

export default function SubmitCoursePage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [instructor, setInstructor] = useState<Instructor | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setIsLoading(true);
      if (currentUser) {
        setUser(currentUser);
        const fetchedInstructor = await getInstructorById(currentUser.uid);
        if (fetchedInstructor) {
          setInstructor(fetchedInstructor);
        } else {
          toast({
            title: "Profile Not Found",
            description: "We couldn't find your instructor profile. Please complete it before creating a course.",
            variant: "destructive"
          });
          router.push('/instructor/dashboard/settings');
        }
      } else {
        setUser(null);
        router.push('/instructor/login');
      }
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, [router, toast]);

  const form = useForm<CourseFormValues>({
    resolver: zodResolver(courseFormSchema),
    defaultValues: {
      title: "",
      subtitle: "",
      category: "",
      department: "",
      subjectLvl: "",
      priceUSD: 0,
      priceMMK: 0,
      description: "",
      tags: "",
      sessionPlan: [{ title: "", description: "" }],
      schedule: {
          days: [],
          startTime: "",
          endTime: "",
          timeZone: "Asia/Yangon",
          startDate: undefined,
          endDate: undefined,
      }
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "sessionPlan",
  });
  
  const selectedCategory = form.watch('category') as keyof typeof categories | undefined;

  const onSubmit: SubmitHandler<CourseFormValues> = async (data) => {
    setIsSubmitting(true);
    if (!instructor) {
        toast({ title: "Error", description: "Instructor profile not loaded. Cannot create course.", variant: "destructive" });
        setIsSubmitting(false);
        return;
    }

    try {
        const courseDataForApi = {
            ...data,
            format: 'Group Course' as const, // Hardcode the format
            tags: data.tags.split(',').map(tag => tag.trim()), // Convert comma-separated string to array
            instructorId: instructor.id,
        };
        await createCourse(courseDataForApi, instructor);
        
        toast({
          title: "Group Class Published!",
          description: "Your new group class is now live and visible to students.",
        });
        router.push("/instructor/dashboard/courses");
    } catch (error) {
        console.error("Failed to create course", error);
        toast({ title: "Submission Failed", description: "Could not publish the course.", variant: "destructive" });
    } finally {
        setIsSubmitting(false);
    }
  };

  if (isLoading || !user) {
    return (
        <div className="flex justify-center items-center h-screen">
            <Loader2 className="h-8 w-8 animate-spin" />
        </div>
    );
  }

  if (!instructor) {
     return (
        <div className="text-center py-20">
            <h2 className="text-2xl font-semibold">Profile Incomplete</h2>
            <p className="mt-2 text-muted-foreground">Please complete your instructor profile before adding a course.</p>
             <Button asChild className="mt-4">
                <Link href="/instructor/dashboard/settings">Go to Profile Settings</Link>
            </Button>
        </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto py-8">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold font-headline">Add New Live Group Class</h1>
        <p className="text-muted-foreground mt-1">Fill out the details below to create your new scheduled group class.</p>
      </div>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <Card>
                <CardHeader><CardTitle>Basic Information</CardTitle></CardHeader>
                <CardContent className="space-y-6">
                    <FormField control={form.control} name="title" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Class Title</FormLabel>
                            <FormControl><Input placeholder="e.g., SAT Math Masterclass" {...field} /></FormControl>
                            <FormMessage />
                        </FormItem>
                    )} />
                    <FormField control={form.control} name="subtitle" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Class Subtitle</FormLabel>
                            <FormControl><Input placeholder="A short, catchy summary of your class" {...field} /></FormControl>
                            <FormMessage />
                        </FormItem>
                    )} />
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <FormField control={form.control} name="category" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Category</FormLabel>
                                <Select onValueChange={(value) => {
                                    field.onChange(value);
                                    form.setValue('department', '');
                                    form.setValue('subjectLvl', '');
                                }} defaultValue={field.value}>
                                    <FormControl><SelectTrigger><SelectValue placeholder="Select a category" /></SelectTrigger></FormControl>
                                    <SelectContent>
                                        {Object.keys(categories).map(cat => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )} />
                        <FormField control={form.control} name="department" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Department</FormLabel>
                                <Select onValueChange={field.onChange} value={field.value} disabled={!selectedCategory}>
                                    <FormControl><SelectTrigger><SelectValue placeholder="Select a department" /></SelectTrigger></FormControl>
                                    <SelectContent>
                                        {selectedCategory && categories[selectedCategory].departments.map(dep => <SelectItem key={dep} value={dep}>{dep}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )} />
                        <FormField control={form.control} name="subjectLvl" render={({ field }) => (
                            <FormItem>
                                <FormLabel>{selectedCategory ? categories[selectedCategory].subjectLvlLabel : 'Subject/Level'}</FormLabel>
                                <Select onValueChange={field.onChange} value={field.value} disabled={!selectedCategory}>
                                    <FormControl><SelectTrigger><SelectValue placeholder="Select one" /></SelectTrigger></FormControl>
                                    <SelectContent>
                                        {selectedCategory && categories[selectedCategory].subjectLvlOptions.map(opt => <SelectItem key={opt} value={opt}>{opt}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )} />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                         <FormField control={form.control} name="priceUSD" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Price per Seat (USD)</FormLabel>
                                <FormControl><Input type="number" placeholder="100" {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />
                         <FormField control={form.control} name="priceMMK" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Price per Seat (MMK)</FormLabel>
                                <FormControl><Input type="number" placeholder="300000" {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Class Schedule</CardTitle>
                    <CardDescription>Set the fixed schedule for this live group class.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField control={form.control} name="schedule.startDate" render={({ field }) => (
                            <FormItem className="flex flex-col">
                                <FormLabel>Start Date</FormLabel>
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <FormControl>
                                            <Button variant={"outline"} className="pl-3 text-left font-normal">
                                                {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                            </Button>
                                        </FormControl>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0" align="start">
                                        <Calendar mode="single" selected={field.value} onSelect={field.onChange} disabled={(date) => date < new Date()} initialFocus />
                                    </PopoverContent>
                                </Popover>
                                <FormMessage />
                            </FormItem>
                        )} />
                         <FormField control={form.control} name="schedule.endDate" render={({ field }) => (
                            <FormItem className="flex flex-col">
                                <FormLabel>End Date</FormLabel>
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <FormControl>
                                            <Button variant={"outline"} className="pl-3 text-left font-normal">
                                                {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                            </Button>
                                        </FormControl>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0" align="start">
                                        <Calendar mode="single" selected={field.value} onSelect={field.onChange} disabled={(date) => date < (form.getValues("schedule.startDate") || new Date())} initialFocus />
                                    </PopoverContent>
                                </Popover>
                                <FormMessage />
                            </FormItem>
                        )} />
                    </div>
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
                        <FormField control={form.control} name="schedule.startTime" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Start Time</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl><SelectTrigger><SelectValue placeholder="Select a time" /></SelectTrigger></FormControl>
                                    <SelectContent>
                                        {timeOptions.map(time => <SelectItem key={time} value={time}>{time}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )} />
                         <FormField control={form.control} name="schedule.endTime" render={({ field }) => (
                            <FormItem>
                                <FormLabel>End Time</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl><SelectTrigger><SelectValue placeholder="Select a time" /></SelectTrigger></FormControl>
                                    <SelectContent>
                                        {timeOptions.map(time => <SelectItem key={time} value={time}>{time}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )} />
                    </div>
                     <FormField control={form.control} name="schedule.timeZone" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Time Zone</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl><SelectTrigger><SelectValue placeholder="Select a time zone" /></SelectTrigger></FormControl>
                                <SelectContent>
                                    {timezones.map(tz => <SelectItem key={tz.value} value={tz.value}>{tz.label}</SelectItem>)}
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )} />
                </CardContent>
            </Card>
            
            <Card>
                <CardHeader>
                    <CardTitle>Session Plan</CardTitle>
                    <CardDescription>Outline the structure of your class, session by session.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {fields.map((field, index) => (
                        <div key={field.id} className="p-4 border rounded-lg space-y-4 relative">
                             <FormField control={form.control} name={`sessionPlan.${index}.title`} render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Session {index+1} Title</FormLabel>
                                    <FormControl><Input placeholder="e.g., Heart of Algebra" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                             <FormField control={form.control} name={`sessionPlan.${index}.description`} render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Session {index+1} Description</FormLabel>
                                    <FormControl><Textarea placeholder="What will be covered in this session?" {...field} /></FormControl>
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
                    <CardTitle>Class Details</CardTitle>
                    <CardDescription>Provide a compelling description and tags for your class.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <FormField control={form.control} name="description" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Class Description</FormLabel>
                            <FormControl><Textarea placeholder="Describe your class in detail..." className="min-h-40" {...field} /></FormControl>
                            <FormMessage />
                        </FormItem>
                    )} />

                    <FormField control={form.control} name="tags" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Tags</FormLabel>
                            <FormControl><Input placeholder="e.g., SAT, Math, Advanced" {...field} /></FormControl>
                            <FormDescription>Separate tags with a comma. These help students find your class.</FormDescription>
                            <FormMessage />
                        </FormItem>
                    )} />
                </CardContent>
            </Card>
            
            <div className="flex justify-end">
              <Button type="submit" disabled={isSubmitting || !instructor} size="lg">
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Publish Group Class
              </Button>
            </div>
        </form>
      </Form>
    </div>
  );
}
