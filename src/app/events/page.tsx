// src/app/events/page.tsx
'use client';

import { useState, useEffect, useMemo } from 'react';
import type { Event } from '@/lib/types';
import { getAllEvents } from '@/lib/eventService';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import EventCard from '@/components/event-card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Search, X, Calendar } from 'lucide-react';
import Link from 'next/link';

export default function DiscoverEventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // State for filter inputs
  const [searchTerm, setSearchTerm] = useState('');
  const [type, setType] = useState('all');
  const [cost, setCost] = useState('all');
  const [category, setCategory] = useState('all');

  // State for applied filters
  const [appliedFilters, setAppliedFilters] = useState({
    searchTerm: '',
    type: 'all',
    cost: 'all',
    category: 'all',
  });

  const [allCategories, setAllCategories] = useState<string[]>([]);
  const [allTypes, setAllTypes] = useState<string[]>([]);
  const [allCosts, setAllCosts] = useState<string[]>([]);

  useEffect(() => {
    async function fetchEvents() {
      setIsLoading(true);
      const fetchedEvents = await getAllEvents();
      setEvents(fetchedEvents);
      // Dynamically populate filter options from data
      setAllCategories([...new Set(fetchedEvents.map(e => e.category))]);
      setAllTypes([...new Set(fetchedEvents.map(e => e.type))]);
      setAllCosts([...new Set(fetchedEvents.map(e => e.cost))]);
      setIsLoading(false);
    }
    fetchEvents();
  }, []);

  const handleApplyFilters = () => {
    setAppliedFilters({ searchTerm, type, cost, category });
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setType('all');
    setCost('all');
    setCategory('all');
    setAppliedFilters({
      searchTerm: '',
      type: 'all',
      cost: 'all',
      category: 'all',
    });
  };

  const filteredEvents = useMemo(() => {
    return events.filter(event => {
      const searchTermMatch =
        appliedFilters.searchTerm === '' ||
        event.title.toLowerCase().includes(appliedFilters.searchTerm.toLowerCase()) ||
        event.description.toLowerCase().includes(appliedFilters.searchTerm.toLowerCase());

      const typeMatch = appliedFilters.type === 'all' || event.type === appliedFilters.type;
      const costMatch = appliedFilters.cost === 'all' || event.cost === appliedFilters.cost;
      const categoryMatch = appliedFilters.category === 'all' || event.category === appliedFilters.category;

      return searchTermMatch && typeMatch && costMatch && categoryMatch;
    });
  }, [events, appliedFilters]);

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
        <Button asChild variant="outline" className="mt-6">
            <Link href="/events/calendar">
                <Calendar className="mr-2 h-4 w-4" />
                View Calendar
            </Link>
        </Button>
      </div>

      <Card className="mb-8">
        <CardContent className="p-4 md:p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            <Input
              placeholder="Search by keyword..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="md:col-span-2 xl:col-span-1"
            />
            <Select value={type} onValueChange={setType}>
              <SelectTrigger><SelectValue placeholder="All Types" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {allTypes.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={cost} onValueChange={setCost}>
              <SelectTrigger><SelectValue placeholder="All Costs" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Costs</SelectItem>
                 {allCosts.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger><SelectValue placeholder="All Categories" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {allCategories.map((c, index) => <SelectItem key={`${c}-${index}`} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
            <div className="flex flex-col sm:flex-row gap-2 md:col-span-2 xl:col-span-1">
              <Button onClick={handleApplyFilters} className="w-full">
                <Search className="mr-2 h-4 w-4" /> Apply
              </Button>
              <Button onClick={handleClearFilters} variant="ghost" className="w-full">
                <X className="mr-2 h-4 w-4" /> Clear
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
         <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(6)].map((_, i) => <EventSkeleton key={i} />)}
         </div>
      ) : filteredEvents.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredEvents.map((event) => (
                <EventCard key={event.id} event={event} />
            ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-card rounded-lg">
            <h2 className="text-2xl font-semibold">No Events Found</h2>
            <p className="mt-2 text-muted-foreground">Try adjusting your filters or check back later for new events.</p>
        </div>
      )}
    </div>
  );
}
