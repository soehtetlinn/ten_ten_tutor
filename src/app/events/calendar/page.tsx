// src/app/events/calendar/page.tsx
'use client';

import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Loader2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { getAllEvents } from '@/lib/eventService';
import type { Event } from '@/lib/types';
import { format } from 'date-fns';
import EventCard from '@/components/event-card';

export default function EventsCalendarPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());

  useEffect(() => {
    async function fetchEvents() {
      setIsLoading(true);
      const fetchedEvents = await getAllEvents();
      setEvents(fetchedEvents);
      setIsLoading(false);
    }
    fetchEvents();
  }, []);

  const eventDays = useMemo(() => {
    return events.map(event => new Date(event.date));
  }, [events]);

  const eventsOnSelectedDate = useMemo(() => {
    if (!selectedDate) return [];
    return events.filter(event => {
      const eventDate = new Date(event.date);
      return format(eventDate, 'yyyy-MM-dd') === format(selectedDate, 'yyyy-MM-dd');
    });
  }, [events, selectedDate]);
  
  if (isLoading) {
    return <div className="flex justify-center items-center h-[calc(100vh-10rem)]"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  return (
    <div className="container max-w-screen-xl py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
             <div className="flex items-center gap-4 mb-8">
                <Button variant="outline" size="icon" asChild>
                    <Link href="/events"><ArrowLeft/></Link>
                </Button>
                <div>
                    <h1 className="text-3xl font-bold font-headline">Events Calendar</h1>
                    <p className="text-muted-foreground mt-1">Click on a highlighted date to see the events for that day.</p>
                </div>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
                <Card>
                    <CardContent className="p-0 sm:p-2 flex justify-center">
                         <Calendar
                            mode="single"
                            selected={selectedDate}
                            onSelect={setSelectedDate}
                            modifiers={{ event: eventDays }}
                            modifiersStyles={{ event: { border: "2px solid hsl(var(--primary))", borderRadius: 'var(--radius)' } }}
                            className="rounded-md"
                        />
                    </CardContent>
                </Card>
                <div>
                    <h2 className="text-2xl font-bold font-headline mb-4">
                        {selectedDate ? `Events on ${format(selectedDate, 'MMMM d, yyyy')}` : 'Select a date'}
                    </h2>
                     {selectedDate && eventsOnSelectedDate.length > 0 ? (
                        <div className="space-y-6">
                            {eventsOnSelectedDate.map(event => (
                                <EventCard key={event.id} event={event} />
                            ))}
                        </div>
                    ) : selectedDate ? (
                        <Card className="text-center py-12">
                            <CardContent>
                                <h3 className="text-xl font-semibold">No Events Found</h3>
                                <p className="mt-2 text-muted-foreground">There are no events scheduled for this date.</p>
                            </CardContent>
                        </Card>
                    ) : (
                         <Card className="text-center py-12">
                            <CardContent>
                                <h3 className="text-xl font-semibold">Select a Date</h3>
                                <p className="mt-2 text-muted-foreground">Click on the calendar to see scheduled events.</p>
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>
        </div>
    </div>
  );
}
