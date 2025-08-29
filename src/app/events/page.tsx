
// src/app/events/page.tsx
'use client';
import { useState, useEffect, useMemo, Suspense } from 'react';
import type { Event } from '@/lib/types';
import EventCard from '@/components/event-card';
import { Skeleton } from '@/components/ui/skeleton';
import { getAllEvents } from '@/lib/eventService';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { PlusCircle, ListFilter, X } from 'lucide-react';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

const eventCategories = ["Study Abroad", "Test Prep", "Career", "Self Development", "Networking"];

function EventsPageContent() {
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const searchParams = useSearchParams();
  
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  
  useEffect(() => {
    async function fetchEvents() {
      setIsLoading(true);
      try {
        const fetchedEvents = await getAllEvents();
        setEvents(fetchedEvents);
      } catch (error) {
          console.error("Failed to fetch events:", error);
          setEvents([]);
      } finally {
        setIsLoading(false);
      }
    }
    fetchEvents();
  }, []);
  
  useEffect(() => {
      const categoryFromUrl = searchParams.get('category');
      if (categoryFromUrl) {
          setSelectedCategories([categoryFromUrl]);
      }
  }, [searchParams]);

  const filteredEvents = useMemo(() => {
    return events.filter(event => {
      const categoryMatch = selectedCategories.length === 0 || selectedCategories.includes(event.category);
      return categoryMatch;
    });
  }, [events, selectedCategories]);

  const handleCategoryChange = (category: string) => {
    setSelectedCategories(prev => 
      prev.includes(category) 
        ? prev.filter(c => c !== category) 
        : [...prev, category]
    );
  };
  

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
    <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
      <aside className="md:col-span-1">
        <Card>
          <CardContent className="p-4 space-y-4">
              <div>
                  <Label className="font-semibold flex items-center gap-2"><ListFilter size={16}/> Filter by Category</Label>
                  <div className="mt-4 space-y-2">
                      {eventCategories.map(category => (
                          <div key={category} className="flex items-center space-x-2">
                              <Checkbox
                                  id={`category-${category}`}
                                  checked={selectedCategories.includes(category)}
                                  onCheckedChange={() => handleCategoryChange(category)}
                              />
                              <Label htmlFor={`category-${category}`} className="font-normal cursor-pointer flex-1">{category}</Label>
                          </div>
                      ))}
                  </div>
              </div>
               {selectedCategories.length > 0 && (
                <div className="pt-2 border-t">
                    <Button variant="ghost" size="sm" onClick={() => setSelectedCategories([])} className="w-full text-xs h-8">
                      <X className="mr-2 h-4 w-4"/>
                      Clear Filters
                    </Button>
                </div>
              )}
          </CardContent>
        </Card>
      </aside>
      <main className="md:col-span-3">
        {isLoading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {[...Array(6)].map((_, i) => <EventSkeleton key={i} />)}
            </div>
        ) : filteredEvents.length > 0 ? (
            <div className="grid sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredEvents.map((event) => (
                    <EventCard key={event.id} event={event} />
                ))}
            </div>
        ) : (
            <div className="text-center py-20 bg-card rounded-lg col-span-full">
                <h2 className="text-2xl font-semibold">No Events Found</h2>
                <p className="mt-2 text-muted-foreground">Try adjusting your filters or check if events have been added.</p>
            </div>
        )}
      </main>
    </div>
  );
}


export default function CommunityEventsPage() {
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
      <div className="flex items-center justify-between mb-12">
        <div className="text-left">
            <h1 className="text-4xl md:text-5xl font-bold font-headline">Community Events</h1>
            <p className="mt-4 text-lg text-muted-foreground">Explore workshops, seminars, and networking events.</p>
        </div>
        <Button asChild>
            <Link href="/events/new"><PlusCircle className="mr-2"/> Post Your Event</Link>
        </Button>
      </div>
      <Suspense fallback={
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(6)].map((_, i) => <EventSkeleton key={i} />)}
         </div>
      }>
        <EventsPageContent />
      </Suspense>
    </div>
  );
}
