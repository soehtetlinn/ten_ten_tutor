// src/app/events/new/page.tsx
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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { useToast } from "@/hooks/use-toast";
import { createEvent } from "@/lib/eventService";
import { Loader2, CalendarIcon, ArrowLeft } from "lucide-react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged, type User } from "firebase/auth";
import { auth } from "@/lib/firebase";
import Link from 'next/link';
import { format } from "date-fns";
import { getStudentById } from "@/lib/studentService";
import { getInstructorById } from "@/lib/instructorService";

const eventFormSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters."),
  description: z.string().min(20, "Description must be at least 20 characters."),
  category: z.string().min(1, "Category is required."),
  date: z.date({ required_error: "Please select a date." }),
  time: z.string().min(1, "Please select a time."),
  eventType: z.enum(['Virtual', 'In-Person']),
  location: z.string().optional(),
  virtualLink: z.string().url().optional().or(z.literal('')),
  cost: z.enum(['Free', 'Paid']),
  price: z.coerce.number().optional(),
  hostedBy: z.enum(['Me', 'Someone Else']),
  hostName: z.string().optional(),
}).refine(data => data.eventType === 'In-Person' ? !!data.location : true, {
    message: "Location is required for In-Person events.",
    path: ["location"],
}).refine(data => data.eventType === 'Virtual' ? !!data.virtualLink : true, {
    message: "A valid URL is required for Virtual events.",
    path: ["virtualLink"],
}).refine(data => data.cost === 'Paid' ? (data.price !== undefined && data.price > 0) : true, {
    message: "Price is required for Paid events.",
    path: ["price"],
}).refine(data => data.hostedBy === 'Someone Else' ? !!data.hostName : true, {
    message: "Host name is required when the event is hosted by someone else.",
    path: ["hostName"],
});

type EventFormValues = z.infer<typeof eventFormSchema>;

const timeOptions = Array.from({ length: 48 }, (_, i) => {
    const totalMinutes = i * 30;
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    const formattedHours = hours.toString().padStart(2, '0');
    const formattedMinutes = minutes.toString().padStart(2, '0');
    return `${formattedHours}:${formattedMinutes}`;
});

export default function NewEventPage() {
  const [user, setUser] = useState<User | null>(null);
  const [userName, setUserName] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setIsLoading(true);
      if (currentUser) {
        setUser(currentUser);
        // Determine if user is student or instructor and fetch their name
        const student = await getStudentById(currentUser.uid);
        if (student) {
          setUserName(student.name);
        } else {
          const instructor = await getInstructorById(currentUser.uid);
          setUserName(instructor?.name || 'Anonymous');
        }
      } else {
        router.push('/student/login'); // Or a generic login page
      }
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, [router]);

  const form = useForm<EventFormValues>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: {
      title: "",
      description: "",
      category: "",
      eventType: "Virtual",
      cost: "Free",
      hostedBy: "Me",
      location: "",
      virtualLink: "",
      price: 0,
      hostName: "",
    },
  });

  const eventType = form.watch('eventType');
  const cost = form.watch('cost');
  const hostedBy = form.watch('hostedBy');

  const onSubmit: SubmitHandler<EventFormValues> = async (data) => {
    if (!user) {
        toast({ title: "Error", description: "You must be logged in to create an event.", variant: "destructive" });
        return;
    }
    setIsSubmitting(true);
    
    // Combine date and time
    const [hours, minutes] = data.time.split(':').map(Number);
    const combinedDateTime = new Date(data.date);
    combinedDateTime.setHours(hours, minutes);

    try {
        const eventData = {
            title: data.title,
            description: data.description,
            category: data.category,
            date: combinedDateTime.toISOString(),
            type: data.eventType,
            cost: data.cost,
            price: data.price,
            location: data.location,
            virtualLink: data.virtualLink,
            host: {
                name: data.hostedBy === 'Me' ? userName : data.hostName!,
                id: data.hostedBy === 'Me' ? user.uid : undefined,
            },
            imageUrl: 'https://placehold.co/600x400.png', // Default image
        };

        const eventId = await createEvent(eventData);
        toast({
          title: "Event Published!",
          description: "Your event is now live for others to see.",
        });
        router.push(`/events/${eventId}`);
    } catch (error) {
        console.error("Failed to create event", error);
        toast({ title: "Submission Failed", description: "Could not publish the event.", variant: "destructive" });
    } finally {
        setIsSubmitting(false);
    }
  };
  
  if (isLoading) {
    return <div className="flex h-screen items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  return (
    <div className="max-w-2xl mx-auto py-8">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="outline" size="icon" asChild>
            <Link href="/events"><ArrowLeft/></Link>
        </Button>
        <div>
            <h1 className="text-3xl font-bold font-headline">Post a New Event</h1>
            <p className="text-muted-foreground mt-1">Share an educational event with the community.</p>
        </div>
      </div>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <Card>
            <CardHeader><CardTitle>Event Details</CardTitle></CardHeader>
            <CardContent className="space-y-6">
              <FormField control={form.control} name="title" render={({ field }) => (
                <FormItem>
                  <FormLabel>Event Title</FormLabel>
                  <FormControl><Input placeholder="e.g., Introduction to Python Workshop" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="description" render={({ field }) => (
                <FormItem>
                  <FormLabel>Event Description</FormLabel>
                  <FormControl><Textarea placeholder="What is this event about?" className="min-h-32" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
               <FormField control={form.control} name="category" render={({ field }) => (
                <FormItem>
                  <FormLabel>Category</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Select a category" /></SelectTrigger></FormControl>
                    <SelectContent>
                      <SelectItem value="Study Abroad">Study Abroad</SelectItem>
                      <SelectItem value="Test Prep">Test Prep</SelectItem>
                      <SelectItem value="Career">Career</SelectItem>
                      <SelectItem value="Self Development">Self Development</SelectItem>
                      <SelectItem value="Networking">Networking</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader><CardTitle>When and Where</CardTitle></CardHeader>
            <CardContent className="space-y-6">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField control={form.control} name="date" render={({ field }) => (
                        <FormItem className="flex flex-col">
                            <FormLabel>Date</FormLabel>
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
                    <FormField control={form.control} name="time" render={({ field }) => (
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
                </div>
                 <FormField control={form.control} name="eventType" render={({ field }) => (
                    <FormItem className="space-y-3">
                        <FormLabel>Event Type</FormLabel>
                        <FormControl>
                            <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex space-x-4">
                                <FormItem className="flex items-center space-x-2 space-y-0">
                                    <FormControl><RadioGroupItem value="Virtual" /></FormControl>
                                    <FormLabel className="font-normal">Virtual</FormLabel>
                                </FormItem>
                                 <FormItem className="flex items-center space-x-2 space-y-0">
                                    <FormControl><RadioGroupItem value="In-Person" /></FormControl>
                                    <FormLabel className="font-normal">In-Person</FormLabel>
                                </FormItem>
                            </RadioGroup>
                        </FormControl>
                    </FormItem>
                 )} />
                 {eventType === 'In-Person' && (
                     <FormField control={form.control} name="location" render={({ field }) => (
                        <FormItem>
                        <FormLabel>Location</FormLabel>
                        <FormControl><Input placeholder="e.g., 123 Main St, Yangon" {...field} /></FormControl>
                        <FormMessage />
                        </FormItem>
                    )} />
                 )}
                 {eventType === 'Virtual' && (
                     <FormField control={form.control} name="virtualLink" render={({ field }) => (
                        <FormItem>
                        <FormLabel>Virtual Link</FormLabel>
                        <FormControl><Input placeholder="e.g., https://meet.google.com/..." {...field} /></FormControl>
                        <FormMessage />
                        </FormItem>
                    )} />
                 )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Additional Info</CardTitle></CardHeader>
            <CardContent className="space-y-6">
                <FormField control={form.control} name="cost" render={({ field }) => (
                    <FormItem className="space-y-3">
                        <FormLabel>Cost</FormLabel>
                        <FormControl>
                            <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex space-x-4">
                                <FormItem className="flex items-center space-x-2 space-y-0">
                                    <FormControl><RadioGroupItem value="Free" /></FormControl>
                                    <FormLabel className="font-normal">Free</FormLabel>
                                </FormItem>
                                 <FormItem className="flex items-center space-x-2 space-y-0">
                                    <FormControl><RadioGroupItem value="Paid" /></FormControl>
                                    <FormLabel className="font-normal">Paid</FormLabel>
                                </FormItem>
                            </RadioGroup>
                        </FormControl>
                    </FormItem>
                )} />
                {cost === 'Paid' && (
                    <FormField control={form.control} name="price" render={({ field }) => (
                        <FormItem>
                        <FormLabel>Price (USD)</FormLabel>
                        <FormControl><Input type="number" placeholder="10" {...field} /></FormControl>
                        <FormMessage />
                        </FormItem>
                    )} />
                )}

                 <FormField control={form.control} name="hostedBy" render={({ field }) => (
                    <FormItem className="space-y-3">
                        <FormLabel>Who is hosting this event?</FormLabel>
                        <FormControl>
                            <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex space-x-4">
                                <FormItem className="flex items-center space-x-2 space-y-0">
                                    <FormControl><RadioGroupItem value="Me" /></FormControl>
                                    <FormLabel className="font-normal">I am</FormLabel>
                                </FormItem>
                                 <FormItem className="flex items-center space-x-2 space-y-0">
                                    <FormControl><RadioGroupItem value="Someone Else" /></FormControl>
                                    <FormLabel className="font-normal">Someone Else</FormLabel>
                                </FormItem>
                            </RadioGroup>
                        </FormControl>
                    </FormItem>
                )} />

                 {hostedBy === 'Someone Else' && (
                     <FormField control={form.control} name="hostName" render={({ field }) => (
                        <FormItem>
                        <FormLabel>Host's Name</FormLabel>
                        <FormControl><Input placeholder="e.g., EducationUSA" {...field} /></FormControl>
                        <FormMessage />
                        </FormItem>
                    )} />
                 )}
            </CardContent>
          </Card>
           
          <div className="flex justify-end">
              <Button type="submit" disabled={isSubmitting} size="lg">
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Publish Event
              </Button>
            </div>
        </form>
      </Form>
    </div>
  );
}
