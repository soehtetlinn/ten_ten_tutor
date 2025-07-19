// src/app/events/page.tsx
'use client';

import { useState, useEffect } from 'react';
import type { Event } from '@/lib/types';
import { getAllEvents } from '@/lib/eventService';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import EventCard from '@/components/event-card';

export default function DiscoverEventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchEvents() {
      setIsLoading(true);
      const fetchedEvents = await getAllEvents();
      setEvents(fetchedEvents);
      setIsLoading(false);
    }
    fetchEvents();
  }, []);

  const EventSkeleton = () => (
    <div className="flex flex-col space-y-3">
      <Skeleton className="h-[200px] w-full rounded-xl" />
      <div className="space-y-2">
        <Skeleton className="h-4 w-1/4" />
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </div>
    </div>
  );

  return (
    <div className="container max-w-screen-xl py-12 px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold font-headline">Discover Events</h1>
        <p className="mt-4 text-lg text-muted-foreground">Find educational seminars, networking meetups, and workshops.</p>
      </div>

      {/* Filter/Search section will be added later */}
      <Card className="mb-8">
        <CardContent className="p-4 md:p-6">
            <p className="text-muted-foreground text-center">Filters and search functionality coming soon!</p>
        </CardContent>
      </Card>

      {isLoading ? (
         <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(6)].map((_, i) => <EventSkeleton key={i} />)}
         </div>
      ) : events.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {events.map((event) => (
                <EventCard key={event.id} event={event} />
            ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-card rounded-lg">
            <h2 className="text-2xl font-semibold">No Events Found</h2>
            <p className="mt-2 text-muted-foreground">Check back later for new events or add some to the 'events' collection in Firestore.</p>
        </div>
      )}
    </div>
  );
}
