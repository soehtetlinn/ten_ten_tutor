// src/app/admin/dashboard/events/page.tsx
"use client"
import Link from "next/link";
import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PlusCircle, Edit, Trash2, Loader2, Calendar, MapPin, Users } from "lucide-react";
import { Event } from "@/lib/types";
import { getAllEvents } from "@/lib/eventService";
import { deleteEventAsAdmin } from "@/lib/eventService";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";


export default function AdminEventsPage() {
  const [allEvents, setAllEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [eventToDelete, setEventToDelete] = useState<Event | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    async function fetchEvents() {
      setIsLoading(true);
      try {
        const events = await getAllEvents();
        setAllEvents(events);
      } catch (error) {
        console.error("Failed to fetch events:", error);
        setAllEvents([]);
      } finally {
        setIsLoading(false);
      }
    }
    fetchEvents();
  }, []);

  const handleDeleteClick = (event: Event) => {
    setEventToDelete(event);
  };

  const handleConfirmDelete = async () => {
    if (!eventToDelete) return;

    setIsDeleting(true);
    try {
      const result = await deleteEventAsAdmin(eventToDelete.id);
      if (result.success) {
        setAllEvents(prevEvents => prevEvents.filter(e => e.id !== eventToDelete.id));
        toast({
          title: "Event Deleted",
          description: `"${eventToDelete.title}" has been successfully deleted.`,
        });
      } else {
        throw new Error(result.error);
      }
    } catch (error: any) {
      console.error("Failed to delete event:", error);
      toast({
        title: "Deletion Failed",
        description: error.message || "Could not delete the event. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
      setEventToDelete(null);
    }
  };

  const EventSkeleton = () => (
    <Card className="flex flex-col">
      <Skeleton className="h-40 w-full rounded-t-lg" />
      <div className="p-4 space-y-2">
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-4 w-1/4" />
      </div>
       <div className="p-4 flex gap-2">
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
      </div>
    </Card>
  );

  return (
    <>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold font-headline">Manage Events</h1>
            <p className="text-muted-foreground mt-1">Manage all community events on the platform.</p>
          </div>
          <Button asChild>
            <Link href="/admin/dashboard/events/new">
              <PlusCircle className="mr-2 h-4 w-4" />
              Add New Event
            </Link>
          </Button>
        </div>

        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => <EventSkeleton key={i} />)}
          </div>
        ) : allEvents.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {allEvents.map(event => (
              <Card key={event.id} className="flex flex-col">
                <CardHeader className="p-0">
                  <Image
                      src={event.imageUrl || 'https://placehold.co/600x400.png'}
                      alt={event.title}
                      width={400}
                      height={200}
                      className="w-full h-40 object-cover rounded-t-lg"
                  />
                </CardHeader>
                <CardContent className="pt-4 flex-grow space-y-2">
                    <div className="flex justify-between items-start">
                        <Badge variant="secondary">{event.category}</Badge>
                        <Badge variant={event.cost === 'Free' ? 'default' : 'destructive'} className="capitalize">{event.cost}</Badge>
                    </div>
                    <h3 className="font-bold font-headline text-lg mt-2">{event.title}</h3>
                    <p className="text-sm text-muted-foreground flex items-center gap-2"><Calendar size={14} /> {format(new Date(event.date), 'EEE, MMM d, yyyy @ h:mm a')}</p>
                    <p className="text-sm text-muted-foreground flex items-center gap-2"><Users size={14} /> Hosted by {event.host.name}</p>
                </CardContent>
                <CardFooter className="flex gap-2">
                  <Button variant="outline" size="sm" className="w-full" asChild>
                    <Link href={`/admin/dashboard/events/${event.id}/edit`}>
                      <Edit className="mr-2 h-4 w-4" />
                      Edit
                    </Link>
                  </Button>
                  <Button variant="destructive" size="sm" className="w-full" onClick={() => handleDeleteClick(event)}>
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="text-center py-12">
              <CardContent>
                  <h2 className="text-2xl font-semibold">No Events Found</h2>
                  <p className="mt-2 text-muted-foreground">Click "Add New Event" to get started.</p>
              </CardContent>
          </Card>
        )}
      </div>

      <AlertDialog open={!!eventToDelete} onOpenChange={(open) => !open && setEventToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the event
              <span className="font-bold"> "{eventToDelete?.title}"</span> and remove it from the platform.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setEventToDelete(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDelete} disabled={isDeleting}>
              {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Continue
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
