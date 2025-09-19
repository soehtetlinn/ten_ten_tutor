// src/app/admin/dashboard/events/[id]/edit/page.tsx
"use client";

import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { useToast } from "@/hooks/use-toast";
import { getEventById, updateEvent } from "@/lib/eventService";
import { Loader2, CalendarIcon, ArrowLeft } from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import { useRouter, useParams, notFound } from "next/navigation";
import Link from 'next/link';
import { format, parseISO } from "date-fns";
import type { Event } from "@/lib/types";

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
  hostName: z.string().min(1, "Host name is required."),
}).refine(data => data.eventType === 'In-Person' ? !!data.location : true, {
    message: "Location is required for In-Person events.",
    path: ["location"],
}).refine(data => data.eventType === 'Virtual' ? !!data.virtualLink : true, {
    message: "A valid URL is required for Virtual events.",
    path: ["virtualLink"],
}).refine(data => data.cost === 'Paid' ? (data.price !== undefined && data.price > 0) : true, {
    message: "Price is required for Paid events.",
    path: ["price"],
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

export default function AdminEditEventPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [event, setEvent] = useState<Event | null>(null);
  const { toast } = useToast();
  const router = useRouter();
  const params = useParams();
  const eventId = params.id as string;

  const form = useForm<EventFormValues>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: {},
  });
  
  const fetchEventData = useCallback(async () => {
    if (!eventId) {
      notFound();
      return;
    }
    setIsFetching(true);
    try {
      const fetchedEvent = await getEventById(eventId);
      if (fetchedEvent) {
        setEvent(fetchedEvent);
        const eventDate = parseISO(fetchedEvent.date);
        form.reset({
          title: fetchedEvent.title,
          description: fetchedEvent.description,
          category: fetchedEvent.category,
          date: eventDate,
          time: format(eventDate, 'HH:mm'),
          eventType: fetchedEvent.type,
          location: fetchedEvent.location,
          virtualLink: fetchedEvent.virtualLink,
          cost: fetchedEvent.cost,
          price: fetchedEvent.price,
          hostName: fetchedEvent.host.name,
        });
      } else {
        notFound();
      }
    } catch (error) {
      console.error("Failed to fetch event", error);
      toast({ title: "Error", description: "Could not load event data.", variant: "destructive" });
    } finally {
      setIsFetching(false);
    }
  }, [eventId, form, toast]);

  useEffect(() => {
    fetchEventData();
  }, [fetchEventData]);

  const eventType = form.watch('eventType');
  const cost = form.watch('cost');

  const onSubmit: SubmitHandler<EventFormValues> = async (data) => {
    setIsSubmitting(true);
    
    // Combine date and time
    const [hours, minutes] = data.time.split(':').map(Number);
    const combinedDateTime = new Date(data.date);
    combinedDateTime.setHours(hours, minutes);

    try {
        const eventData: Partial<Event> = {
            title: data.title,
            description: data.description,
            category: data.category,
            date: combinedDateTime.toISOString(),
            type: data.eventType,
            cost: data.cost,
            price: data.price,
            location: data.location,
            virtualLink: data.virtualLink,
            host: { name: data.hostName },
        };

        await updateEvent(eventId, eventData);
        toast({
          title: "Event Updated!",
          description: "Your changes to the event have been saved.",
        });
        router.push(`/admin/dashboard/events`);
    } catch (error) {
        console.error("Failed to update event", error);
        toast({ title: "Update Failed", description: "Could not save the event changes.", variant: "destructive" });
    } finally {
        setIsSubmitting(false);
    }
  };
  
    if (isFetching) {
    return (
        <div className="flex justify-center items-center h-[calc(100vh-10rem)]">
            <Loader2 className="h-8 w-8 animate-spin" />
        </div>
    );
  }

  if (!event) {
     return (
        <div className="text-center py-20">
            <h2 className="text-2xl font-semibold">Event Not Found</h2>
            <p className="mt-2 text-muted-foreground">Could not find an event with this ID.</p>
        </div>
    );
  }


  return (
    <div className="max-w-2xl mx-auto py-8">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="outline" size="icon" asChild>
            <Link href="/admin/dashboard/events"><ArrowLeft/></Link>
        </Button>
        <div>
            <h1 className="text-3xl font-bold font-headline">Edit Event</h1>
            <p className="text-muted-foreground mt-1">Make changes to "{event.title}".</p>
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
                 <FormField control={form.control} name="hostName" render={({ field }) => (
                    <FormItem>
                    <FormLabel>Host's Name</FormLabel>
                    <FormControl><Input placeholder="e.g., EducationUSA" {...field} /></FormControl>
                    <FormMessage />
                    </FormItem>
                )} />
            </CardContent>
          </Card>
           
          <div className="flex justify-end">
              <Button type="submit" disabled={isSubmitting} size="lg">
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save Changes
              </Button>
            </div>
        </form>
      </Form>
    </div>
  );
}
